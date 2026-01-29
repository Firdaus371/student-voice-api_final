package handler

import (
	"fmt"
	"net/http"
	"path/filepath" // Tambahan untuk ekstensi file
	"strconv"
	"time"

	"github.com/Firdaus371/student-voice-api/internal/model"
	"github.com/Firdaus371/student-voice-api/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid" // Pastikan library ini ada
)

type AspirationHandler struct {
	service service.AspirationService
}

func NewAspirationHandler(service service.AspirationService) *AspirationHandler {
	return &AspirationHandler{service: service}
}

// 1. CREATE ASPIRATION
func (h *AspirationHandler) Create(c *gin.Context) {
	title := c.PostForm("title")
	content := c.PostForm("content")
	category := c.PostForm("category")
	isAnonStr := c.PostForm("is_anonymous")
	isAnon, _ := strconv.ParseBool(isAnonStr)

	userID := c.GetInt("user_id")
	if userID == 0 {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	form, _ := c.MultipartForm()
	files := form.File["images"]
	var imagePaths []string

	for _, file := range files {
		filename := fmt.Sprintf("%d-%s", time.Now().UnixNano(), file.Filename)
		path := "/uploads/" + filename
		
		if err := c.SaveUploadedFile(file, "."+path); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar: " + err.Error()})
			return
		}
		imagePaths = append(imagePaths, path)
	}

	asp := model.Aspiration{
		UserID:      userID,
		Title:       title,
		Content:     content,
		Category:    category,
		IsAnonymous: isAnon,
		ImageURLs:   imagePaths,
	}

	if err := h.service.Create(&asp); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Aspirasi & Bukti berhasil dikirim", "data": asp})
}

// 2. GET ALL
func (h *AspirationHandler) GetAll(c *gin.Context) {
	aspirations, err := h.service.GetAll()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": aspirations})
}

// 3. GET BY ID
func (h *AspirationHandler) GetByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	asp, err := h.service.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Aspirasi tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": asp})
}

// 4. UPDATE STATUS
func (h *AspirationHandler) UpdateStatus(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var input struct {
		Status string `json:"status"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.UpdateStatus(id, input.Status); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Status berhasil diperbarui"})
}

// 5. REPLY (ADMIN) - PERBAIKAN DI SINI
func (h *AspirationHandler) Reply(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	
	// FIX: Menggunakan PostForm (bukan JSON) karena ada file upload
	message := c.PostForm("message")
	if message == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Pesan balasan wajib diisi"})
		return
	}

	adminID := c.GetInt("user_id")
	var imagePath string

	// FIX: Cek apakah ada file gambar bukti
	file, err := c.FormFile("image")
	if err == nil {
        ext := filepath.Ext(file.Filename)
		filename := fmt.Sprintf("reply_%d_%s%s", id, uuid.New().String(), ext)
		path := "/uploads/" + filename

		if err := c.SaveUploadedFile(file, "."+path); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan bukti gambar"})
			return
		}
		imagePath = path
	}

    // FIX: Mengirim 4 argumen ke service (id, pesan, gambar, adminID)
	if err := h.service.Reply(id, message, imagePath, adminID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Balasan & bukti terkirim"})
}

// 6. DELETE
func (h *AspirationHandler) Delete(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.service.Delete(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Aspirasi dihapus"})
}

// 7. GET STATS
func (h *AspirationHandler) GetStats(c *gin.Context) {
	stats, err := h.service.GetStats()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memuat statistik"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": stats})
}

// 8. ADD COMMENT
func (h *AspirationHandler) AddComment(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	userID := c.GetInt("user_id")
	
	var input struct {
		Content string `json:"content"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.AddComment(id, userID, input.Content); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengirim komentar"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Komentar terkirim"})
}

// 9. GET COMMENTS
func (h *AspirationHandler) GetComments(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	comments, err := h.service.GetComments(id)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"data": []interface{}{}}) 
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": comments})
}