package handler

import (
	"bytes"
	"encoding/json"
	"fmt"
	"math/rand"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/Firdaus371/student-voice-api/internal/model"
	"github.com/Firdaus371/student-voice-api/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// --- DEFINISI INPUT & OUTPUT UNTUK SWAGGER ---

// INPUT
type RegisterInput struct {
	Name     string `json:"name" binding:"required" example:"Budi Santoso"`
	Email    string `json:"email" binding:"required,email" example:"budi@student.com"`
	Password string `json:"password" binding:"required,min=6" example:"rahasia123"`
	NIM      string `json:"nim" example:"12345678"`
	Phone    string `json:"phone" binding:"required" example:"08123456789"`
	Prodi    string `json:"prodi" example:"Informatika"`
	Gender   string `json:"gender" example:"Laki-laki"`
}

type VerifyOTPInput struct {
	Email string `json:"email" binding:"required" example:"budi@student.com"`
	OTP   string `json:"otp" binding:"required" example:"123456"`
}

type LoginInput struct {
	Email    string `json:"email" binding:"required" example:"budi@student.com"`
	Password string `json:"password" binding:"required" example:"rahasia123"`
}

// OUTPUT (RESPONS)
type RegisterResponse struct {
	Message string `json:"message" example:"Kode OTP telah dikirim ke WhatsApp Anda"`
	Email   string `json:"email" example:"budi@student.com"`
	Step    string `json:"step" example:"verification"`
}

type VerifyResponse struct {
	Message string `json:"message" example:"Registrasi Berhasil! Silakan Login."`
}

type LoginResponse struct {
	Token string      `json:"token" example:"eyJhbGciOiJIUzI1Ni..."`
	User  *model.User `json:"user"` // <--- SAYA UBAH INI (Pakai Bintang *)
}

type ErrorResponse struct {
	Error string `json:"error" example:"Input tidak valid"`
}

// --- CACHE & SETUP ---
type TempRegistration struct {
	UserData model.User
	OTP      string
	ExpireAt time.Time
}

var (
	tempStore  = make(map[string]TempRegistration)
	storeMutex sync.Mutex
)

const WA_API_URL = "http://localhost:3000/send/message"

type AuthHandler struct {
	service service.UserService
}

func NewAuthHandler(service service.UserService) *AuthHandler {
	return &AuthHandler{service: service}
}

// --- FUNGSI BANTUAN ---

func generateOTP() string {
	rand.Seed(time.Now().UnixNano())
	return fmt.Sprintf("%06d", rand.Intn(1000000))
}

func formatPhone(phone string) string {
	phone = strings.TrimSpace(phone)
	phone = strings.ReplaceAll(phone, "+", "")
	phone = strings.ReplaceAll(phone, " ", "")
	phone = strings.ReplaceAll(phone, "-", "")
	if strings.HasPrefix(phone, "0") {
		return "62" + phone[1:]
	}
	if strings.HasPrefix(phone, "62") {
		return phone
	}
	return phone
}

func sendWhatsAppOTP(phone, otp string) error {
	formattedPhone := formatPhone(phone)
	if !strings.HasSuffix(formattedPhone, "@s.whatsapp.net") {
		formattedPhone = formattedPhone + "@s.whatsapp.net"
	}
	message := fmt.Sprintf("*KODE OTP ANDA: %s*\n\nJangan berikan kode ini kepada siapapun. Kode berlaku selama 5 menit.", otp)
	payload := map[string]interface{}{"phone": formattedPhone, "message": message}
	jsonPayload, _ := json.Marshal(payload)
	resp, err := http.Post(WA_API_URL, "application/json", bytes.NewBuffer(jsonPayload))
	if err != nil { return err }
	defer resp.Body.Close()
	return nil
}

// --- HANDLER UTAMA ---

// Register godoc
// @Summary      Daftar Akun Baru
// @Description  Mendaftarkan mahasiswa baru dan mengirim OTP WA
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Param        request body RegisterInput true "Data Pendaftaran"
// @Success      200  {object}  RegisterResponse
// @Failure      400  {object}  ErrorResponse
// @Router       /auth/register [post]
func (h *AuthHandler) Register(c *gin.Context) {
	var input RegisterInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid: " + err.Error()})
		return
	}

	otp := generateOTP()
	storeMutex.Lock()
	tempStore[input.Email] = TempRegistration{
		UserData: model.User{
			Name: input.Name, Email: input.Email, Password: input.Password,
			NIM: input.NIM, Phone: input.Phone, Prodi: input.Prodi, Gender: input.Gender, Role: "student",
		},
		OTP: otp, ExpireAt: time.Now().Add(5 * time.Minute),
	}
	storeMutex.Unlock()

	go sendWhatsAppOTP(input.Phone, otp)

	c.JSON(http.StatusOK, RegisterResponse{
		Message: "Kode OTP telah dikirim ke WhatsApp Anda",
		Email:   input.Email,
		Step:    "verification",
	})
}

// VerifyOTP godoc
// @Summary      Verifikasi Kode OTP
// @Description  Memasukkan kode OTP untuk mengaktifkan akun
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Param        request body VerifyOTPInput true "Data OTP"
// @Success      201  {object}  VerifyResponse
// @Failure      400  {object}  ErrorResponse
// @Router       /auth/verify-otp [post]
func (h *AuthHandler) VerifyOTP(c *gin.Context) {
	var input VerifyOTPInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Input tidak valid"})
		return
	}

	storeMutex.Lock()
	defer storeMutex.Unlock()

	data, exists := tempStore[input.Email]
	if !exists {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak ditemukan"})
		return
	}
	if time.Now().After(data.ExpireAt) {
		delete(tempStore, input.Email)
		c.JSON(http.StatusBadRequest, gin.H{"error": "OTP kadaluarsa"})
		return
	}
	if data.OTP != input.OTP {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Kode OTP salah!"})
		return
	}

	if err := h.service.Register(&data.UserData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Gagal registrasi"})
		return
	}
	delete(tempStore, input.Email)

	c.JSON(http.StatusCreated, VerifyResponse{
		Message: "Registrasi Berhasil! Silakan Login.",
	})
}

// Login godoc
// @Summary      Login User
// @Description  Masuk ke aplikasi dan dapatkan Token
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Param        request body LoginInput true "Data Login"
// @Success      200  {object}  LoginResponse
// @Failure      400  {object}  ErrorResponse
// @Router       /auth/login [post]
func (h *AuthHandler) Login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Input salah"})
		return
	}
	token, err := h.service.Login(input.Email, input.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email/Pass salah"})
		return
	}
	user, _ := h.service.GetUserDetails(input.Email)

	c.JSON(http.StatusOK, LoginResponse{
		Token: token,
		User:  user, // Sekarang variable user (tipe pointer) bisa masuk kesini
	})
}

// UPLOAD AVATAR
func (h *AuthHandler) UploadAvatar(c *gin.Context) {
	file, err := c.FormFile("avatar")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File tidak ada"})
		return
	}

	userID := c.GetInt("user_id")
	filename := strconv.Itoa(userID) + "_" + uuid.New().String() + filepath.Ext(file.Filename)
	path := "uploads/" + filename

	if err := c.SaveUploadedFile(file, path); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar"})
		return
	}

	avatarURL := "/uploads/" + filename
	h.service.UpdateAvatar(userID, avatarURL)

	c.JSON(http.StatusOK, gin.H{"avatar_url": avatarURL})
}

// ADMIN: GET ALL USERS
func (h *AuthHandler) GetAllUsers(c *gin.Context) {
	users, err := h.service.GetAllUsers()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal ambil data"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": users})
}

// ADMIN: DELETE USER
func (h *AuthHandler) DeleteUser(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID invalid"})
		return
	}
	if err := h.service.DeleteUser(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal hapus"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "User dihapus"})
}

// UPDATE PROFILE
func (h *AuthHandler) UpdateProfile(c *gin.Context) {
	userID := c.GetInt("user_id")
	name := c.PostForm("name")
	nim := c.PostForm("nim")
	email := c.PostForm("email")
	phone := c.PostForm("phone")
	prodi := c.PostForm("prodi")
	gender := c.PostForm("gender")
	oldPassword := c.PostForm("old_password")
	newPassword := c.PostForm("new_password")

	var avatarURL string
	file, err := c.FormFile("avatar")
	if err == nil {
		ext := filepath.Ext(file.Filename)
		filename := fmt.Sprintf("profile_%d_%d%s", userID, time.Now().UnixNano(), ext)
		path := "/uploads/" + filename
		if err := c.SaveUploadedFile(file, "."+path); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan foto"})
			return
		}
		avatarURL = path
	}

	err = h.service.UpdateProfile(userID, name, nim, email, oldPassword, newPassword, avatarURL, phone, prodi, gender)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	updatedUser, _ := h.service.GetUserDetails(email)
	c.JSON(http.StatusOK, gin.H{"message": "Profil diperbarui", "user": updatedUser})
}