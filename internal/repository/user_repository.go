package repository

import (
	"database/sql"
	"github.com/Firdaus371/student-voice-api/internal/model"
)

type UserRepository struct {
	DB *sql.DB
}

func NewUserRepository(db *sql.DB) *UserRepository {
	return &UserRepository{DB: db}
}

// Create User (Register) - UPDATE: Menyimpan data lengkap (Phone, Prodi, Gender)
func (r *UserRepository) Create(user *model.User) error {
	query := `
		INSERT INTO users (name, nim, email, password, role, phone, prodi, gender) 
		VALUES ($1, $2, $3, $4, 'student', $5, $6, $7) 
		RETURNING id
	`
	return r.DB.QueryRow(query, 
		user.Name, user.NIM, user.Email, user.Password, 
		user.Phone, user.Prodi, user.Gender, // Data Baru
	).Scan(&user.ID)
}

// Find By Email (Login) - UPDATE: Mengambil data lengkap untuk sesi login
func (r *UserRepository) FindByEmail(email string) (*model.User, error) {
	// Menggunakan COALESCE agar tidak error jika data kosong (NULL) di database
	query := `
		SELECT id, name, nim, email, password, role, avatar_url, 
		       COALESCE(phone, ''), COALESCE(prodi, ''), COALESCE(gender, '') 
		FROM users WHERE email = $1
	`
	var user model.User
	err := r.DB.QueryRow(query, email).Scan(
		&user.ID, &user.Name, &user.NIM, &user.Email, &user.Password, &user.Role, &user.AvatarURL,
		&user.Phone, &user.Prodi, &user.Gender, // Scan Data Baru
	)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// Update Avatar (Khusus Ganti Foto Saja)
func (r *UserRepository) UpdateAvatar(userID int, avatarURL string) error {
	_, err := r.DB.Exec("UPDATE users SET avatar_url = $1 WHERE id = $2", avatarURL, userID)
	return err
}

// GetAll (Admin) - UPDATE: Mengambil semua kolom agar tabel admin lengkap
func (r *UserRepository) GetAll() ([]model.User, error) {
	query := `
		SELECT id, name, nim, email, role, avatar_url, 
		       COALESCE(phone, ''), COALESCE(prodi, ''), COALESCE(gender, '') 
		FROM users ORDER BY created_at DESC
	`
	rows, err := r.DB.Query(query)
	if err != nil { return nil, err }
	defer rows.Close()

	var users []model.User
	for rows.Next() {
		var u model.User
		if err := rows.Scan(&u.ID, &u.Name, &u.NIM, &u.Email, &u.Role, &u.AvatarURL, &u.Phone, &u.Prodi, &u.Gender); err != nil {
			return nil, err
		}
		users = append(users, u)
	}
	return users, nil
}

// Delete (Admin)
func (r *UserRepository) Delete(id int) error {
	_, err := r.DB.Exec("DELETE FROM users WHERE id = $1", id)
	return err
}

// --- FUNGSI UPDATE PROFILE ---

// GetByID: Mengambil data user lengkap berdasarkan ID (untuk pre-fill form edit)
func (r *UserRepository) GetByID(id int) (*model.User, error) {
	query := `
		SELECT id, name, nim, email, password, role, avatar_url, 
		       COALESCE(phone, ''), COALESCE(prodi, ''), COALESCE(gender, '')
		FROM users WHERE id = $1
	`
	var user model.User
	err := r.DB.QueryRow(query, id).Scan(
		&user.ID, &user.Name, &user.NIM, &user.Email, &user.Password, &user.Role, &user.AvatarURL,
		&user.Phone, &user.Prodi, &user.Gender,
	)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// Update: Menyimpan perubahan profil (Termasuk Phone, Prodi, Gender)
func (r *UserRepository) Update(user *model.User) error {
	query := `
		UPDATE users 
		SET name = $1, nim = $2, email = $3, password = $4, avatar_url = $5, 
		    phone = $6, prodi = $7, gender = $8
		WHERE id = $9
	`
	_, err := r.DB.Exec(query, 
		user.Name, user.NIM, user.Email, user.Password, user.AvatarURL, 
		user.Phone, user.Prodi, user.Gender, 
		user.ID,
	)
	return err
}