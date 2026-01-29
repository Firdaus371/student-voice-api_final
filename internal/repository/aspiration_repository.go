package repository

import (
	"database/sql"
	"errors"
	"fmt"
	"github.com/Firdaus371/student-voice-api/internal/model"
	"github.com/lib/pq" // WAJIB untuk menangani array PostgreSQL
)

type AspirationRepository struct {
	DB *sql.DB
}

func NewAspirationRepository(db *sql.DB) *AspirationRepository {
	return &AspirationRepository{DB: db}
}

// 1. CREATE: Menyimpan aspirasi beserta array foto
func (r *AspirationRepository) Create(asp *model.Aspiration) error {
	query := `INSERT INTO aspirations (title, content, category, is_anonymous, status, user_id, image_urls) 
              VALUES ($1, $2, $3, $4, $5, $6, $7)`
	
	_, err := r.DB.Exec(query, 
		asp.Title, 
		asp.Content, 
		asp.Category, 
		asp.IsAnonymous, 
		"Menunggu Tinjauan", 
		asp.UserID, 
		pq.Array(asp.ImageURLs),
	)
	return err
}

// 2. GET ALL: Mengambil data aspirasi lengkap dengan identitas pengirim (JOIN users)
// UPDATE: Menambahkan kolom response_image_url
func (r *AspirationRepository) GetAll() ([]model.Aspiration, error) {
	query := `
		SELECT 
			a.id, a.title, a.content, a.category, a.is_anonymous, a.status, a.created_at, a.image_urls,
			u.name as user_name, u.nim as user_nim,
			(SELECT COUNT(*) FROM votes v WHERE v.aspiration_id = a.id)::int as vote_count,
			COALESCE((SELECT message FROM aspiration_responses ar WHERE ar.aspiration_id = a.id LIMIT 1), '') as response,
			COALESCE((SELECT image_url FROM aspiration_responses ar WHERE ar.aspiration_id = a.id LIMIT 1), '') as response_image_url
		FROM aspirations a
		JOIN users u ON a.user_id = u.id
		ORDER BY a.created_at DESC
	`

	rows, err := r.DB.Query(query)
	if err != nil { return nil, err }
	defer rows.Close()

	aspirations := []model.Aspiration{}
	for rows.Next() {
		var asp model.Aspiration
		err := rows.Scan(
			&asp.ID, &asp.Title, &asp.Content, &asp.Category, &asp.IsAnonymous, &asp.Status, &asp.CreatedAt, 
			pq.Array(&asp.ImageURLs),
			&asp.UserName, &asp.UserNIM,
			&asp.VoteCount, &asp.Response, &asp.ResponseImageURL, // UPDATE: Scan kolom baru
		)
		if err != nil {
			fmt.Println("❌ Error Scan Row:", err)
			return nil, err
		}
		aspirations = append(aspirations, asp)
	}
	return aspirations, nil
}

// 3. GET BY ID: Detail aspirasi tunggal dengan JOIN users
// UPDATE: Menambahkan kolom response_image_url
func (r *AspirationRepository) GetByID(id int) (*model.Aspiration, error) {
	query := `
		SELECT 
			a.id, a.title, a.content, a.category, a.is_anonymous, a.status, a.created_at, a.image_urls,
			u.name as user_name, u.nim as user_nim,
			(SELECT COUNT(*) FROM votes v WHERE v.aspiration_id = a.id)::int as vote_count,
			COALESCE((SELECT message FROM aspiration_responses ar WHERE ar.aspiration_id = a.id LIMIT 1), '') as response,
			COALESCE((SELECT image_url FROM aspiration_responses ar WHERE ar.aspiration_id = a.id LIMIT 1), '') as response_image_url
		FROM aspirations a
		JOIN users u ON a.user_id = u.id
		WHERE a.id = $1
	`
	var asp model.Aspiration
	err := r.DB.QueryRow(query, id).Scan(
		&asp.ID, &asp.Title, &asp.Content, &asp.Category, &asp.IsAnonymous, &asp.Status, &asp.CreatedAt, 
		pq.Array(&asp.ImageURLs),
		&asp.UserName, &asp.UserNIM,
		&asp.VoteCount, &asp.Response, &asp.ResponseImageURL, // UPDATE: Scan kolom baru
	)
	if err != nil {
		if err == sql.ErrNoRows { return nil, errors.New("aspirasi tidak ditemukan") }
		return nil, err
	}
	return &asp, nil
}

func (r *AspirationRepository) UpdateStatus(id int, newStatus string) error {
	_, err := r.DB.Exec("UPDATE aspirations SET status = $1 WHERE id = $2", newStatus, id)
	return err
}

// UPDATE: Menambahkan parameter imageURL
func (r *AspirationRepository) Reply(aspirationID int, message string, imageURL string, adminID int) error {
	// Masukkan image_url ke database
	query := "INSERT INTO aspiration_responses (aspiration_id, admin_id, message, image_url) VALUES ($1, $2, $3, $4)"
	_, err := r.DB.Exec(query, aspirationID, adminID, message, imageURL)
	if err != nil { return err }
	
	// Update status jadi selesai/ditindaklanjuti
	_, err = r.DB.Exec("UPDATE aspirations SET status = 'Sedang Ditindaklanjuti' WHERE id = $1", aspirationID)
	return err
}

func (r *AspirationRepository) Delete(id int) error {
	_, err := r.DB.Exec("DELETE FROM aspirations WHERE id = $1", id)
	return err
}

type DashboardStats struct {
	TotalAspirations int    `json:"total_aspirations"` 
	TotalCompleted   int    `json:"total_completed"`
	TotalPending     int    `json:"total_pending"`
	TopCategory      string `json:"top_category"`
	MostVotedTitle   string `json:"most_voted_title"`
	MostVotedTotal   int    `json:"most_voted_total"`
}

func (r *AspirationRepository) GetStats() (*DashboardStats, error) {
	var stats DashboardStats
	r.DB.QueryRow("SELECT COUNT(*) FROM aspirations").Scan(&stats.TotalAspirations)
	r.DB.QueryRow("SELECT COUNT(*) FROM aspirations WHERE status = 'Selesai'").Scan(&stats.TotalCompleted)
	r.DB.QueryRow("SELECT COUNT(*) FROM aspirations WHERE status = 'Menunggu Tinjauan'").Scan(&stats.TotalPending)
	err := r.DB.QueryRow("SELECT category FROM aspirations GROUP BY category ORDER BY COUNT(*) DESC LIMIT 1").Scan(&stats.TopCategory)
	if err != nil { stats.TopCategory = "-" }

	queryTopVote := `
		SELECT a.title, COUNT(v.id) as total_vote
		FROM aspirations a
		LEFT JOIN votes v ON a.id = v.aspiration_id
		GROUP BY a.id, a.title
		ORDER BY total_vote DESC
		LIMIT 1
	`
	err = r.DB.QueryRow(queryTopVote).Scan(&stats.MostVotedTitle, &stats.MostVotedTotal)
	if err != nil {
		stats.MostVotedTitle = "Belum ada vote"
		stats.MostVotedTotal = 0
	}
	return &stats, nil
}

type CommentData struct {
	ID        int    `json:"id"`
	UserName  string `json:"user_name"`
	Content   string `json:"content"`
	CreatedAt string `json:"created_at"`
}

func (r *AspirationRepository) AddComment(aspirationID int, userID int, content string) error {
	_, err := r.DB.Exec("INSERT INTO comments (aspiration_id, user_id, content) VALUES ($1, $2, $3)", aspirationID, userID, content)
	return err
}

func (r *AspirationRepository) GetComments(aspirationID int) ([]CommentData, error) {
	rows, err := r.DB.Query(`SELECT c.id, u.name, c.content, TO_CHAR(c.created_at, 'DD Mon HH24:MI') FROM comments c JOIN users u ON c.user_id = u.id WHERE c.aspiration_id = $1 ORDER BY c.created_at ASC`, aspirationID)
	if err != nil { return nil, err }
	defer rows.Close()
	var comments []CommentData
	for rows.Next() {
		var c CommentData
		rows.Scan(&c.ID, &c.UserName, &c.Content, &c.CreatedAt)
		comments = append(comments, c)
	}
	return comments, nil
}