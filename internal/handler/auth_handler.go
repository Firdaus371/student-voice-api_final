package handler

import (
	"fmt"
	"net/http"
	"path/filepath"
	"strconv"
	"time"

	"github.com/Firdaus371/student-voice-api/internal/model"
	"github.com/Firdaus371/student-voice-api/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type AuthHandler struct {
	service service.UserService
}

func NewAuthHandler(service service.UserService) *AuthHandler {
	return &AuthHandler{service: service}
}

// REGISTER - UPDATE: Menerima input lengkap dari form frontend
func (h *AuthHandler) Register(c *gin.Context) {
	var input struct {
		Name     string `json:"name" binding:"required"`
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required,min=6"`
		NIM      string `json:"nim"`
		Phone    string `json:"phone"`    // Field Baru
		Prodi    string `json:"prodi"`    // Field Baru
		Gender   string `json:"gender"`   // Field Baru
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid: " + err.Error()})
		return
	}

	user := model.User{
		Name:     input.Name,
		Email:    input.Email,
		Password: input.Password,
		NIM:      input.NIM,
		Phone:    input.Phone,
		Prodi:    input.Prodi,
		Gender:   input.Gender,
		Role:     "student",
	}

	if err := h.service.Register(&user); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Gagal registrasi (Email/NIM mungkin sudah dipakai)"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Registrasi berhasil"})
}

// LOGIN
func (h *AuthHandler) Login(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Input salah"})
		return
	}

	token, err := h.service.Login(input.Email, input.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email atau password salah"})
		return
	}

	user, _ := h.service.GetUserDetails(input.Email)

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user":  user,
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

// --- FUNGSI BARU: UPDATE PROFILE LENGKAP ---
func (h *AuthHandler) UpdateProfile(c *gin.Context) {
	userID := c.GetInt("user_id")

	// Ambil data form
	name := c.PostForm("name")
	nim := c.PostForm("nim")
	email := c.PostForm("email")
	phone := c.PostForm("phone")      
	prodi := c.PostForm("prodi")      
	gender := c.PostForm("gender")    
	
	oldPassword := c.PostForm("old_password") 
	newPassword := c.PostForm("new_password") 

	// Handle Foto (Opsional)
	var avatarURL string
	file, err := c.FormFile("avatar")
	if err == nil {
		ext := filepath.Ext(file.Filename)
		filename := fmt.Sprintf("profile_%d_%d%s", userID, time.Now().UnixNano(), ext)
		path := "/uploads/" + filename // Path absolut

		if err := c.SaveUploadedFile(file, "."+path); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan foto baru"})
			return
		}
		avatarURL = path
	}

	// Panggil Service dengan parameter lengkap
	err = h.service.UpdateProfile(userID, name, nim, email, oldPassword, newPassword, avatarURL, phone, prodi, gender)
	
	if err != nil {
		// Kirim error bad request jika validasi gagal (misal password lama salah)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Kirim data user terbaru agar frontend bisa update localStorage
	updatedUser, _ := h.service.GetUserDetails(email)

	c.JSON(http.StatusOK, gin.H{
		"message": "Profil berhasil diperbarui",
		"user":    updatedUser,
	})
}