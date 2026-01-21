package handler

import (
	"net/http"
	"path/filepath"
	"strconv"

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

// REGISTER
func (h *AuthHandler) Register(c *gin.Context) {
	// Gunakan struct khusus untuk menangkap input
	var input struct {
		Name     string `json:"name" binding:"required"`
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required,min=6"`
		NIM      string `json:"nim"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid: " + err.Error()})
		return
	}

	user := model.User{
		Name:     input.Name,
		Email:    input.Email,
		Password: input.Password, // Password mentah masuk ke sini
		NIM:      input.NIM,
		Role:     "student",
	}

	// Password akan di-hash di dalam service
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
		// Error spesifik untuk frontend
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email atau password salah"})
		return
	}
	
	// Ambil data user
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

	userIDFloat, _ := c.Get("user_id")
	userID := int(userIDFloat.(float64))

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