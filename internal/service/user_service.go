package service

import (
	"errors"
	"github.com/Firdaus371/student-voice-api/internal/model"
	"github.com/Firdaus371/student-voice-api/internal/repository"
	"github.com/Firdaus371/student-voice-api/pkg/utils"
	"golang.org/x/crypto/bcrypt"
)

type UserService interface {
	Register(user *model.User) error
	Login(email, password string) (string, error)
	GetUserDetails(email string) (*model.User, error)
	UpdateAvatar(userID int, avatarURL string) error
	GetAllUsers() ([]model.User, error)
	DeleteUser(id int) error
	
	// UPDATE: Menambahkan parameter baru (oldPassword, phone, prodi, gender)
	UpdateProfile(id int, name, nim, email, oldPassword, newPassword, avatarURL, phone, prodi, gender string) error
}

type userService struct {
	repo *repository.UserRepository
}

func NewUserService(repo *repository.UserRepository) UserService {
	return &userService{repo: repo}
}

// REGISTER
func (s *userService) Register(user *model.User) error {
	hashedPwd, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	user.Password = string(hashedPwd)
	
	return s.repo.Create(user)
}

// LOGIN
func (s *userService) Login(email, password string) (string, error) {
	user, err := s.repo.FindByEmail(email)
	if err != nil {
		return "", errors.New("User tidak ditemukan")
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
	if err != nil {
		return "", errors.New("Password salah")
	}

	return utils.GenerateToken(user.ID, user.Role)
}

func (s *userService) GetUserDetails(email string) (*model.User, error) {
	return s.repo.FindByEmail(email)
}

func (s *userService) UpdateAvatar(userID int, avatarURL string) error {
	return s.repo.UpdateAvatar(userID, avatarURL)
}

func (s *userService) GetAllUsers() ([]model.User, error) {
	return s.repo.GetAll()
}

func (s *userService) DeleteUser(id int) error {
	return s.repo.Delete(id)
}

// --- FUNGSI BARU: UPDATE PROFILE DENGAN VALIDASI PASSWORD ---
func (s *userService) UpdateProfile(id int, name, nim, email, oldPassword, newPassword, avatarURL, phone, prodi, gender string) error {
	// 1. Ambil data lama
	existingUser, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("user tidak ditemukan")
	}

	// 2. Update data dasar
	existingUser.Name = name
	existingUser.NIM = nim
	existingUser.Email = email
	existingUser.Phone = phone
	existingUser.Prodi = prodi
	existingUser.Gender = gender

	// 3. Update foto jika ada
	if avatarURL != "" {
		existingUser.AvatarURL = avatarURL
	}

	// 4. Logika Ganti Password
	if newPassword != "" {
		// Wajib isi password lama jika ingin ganti
		if oldPassword == "" {
			return errors.New("password lama wajib diisi untuk keamanan")
		}

		// Cek apakah password lama benar
		err := bcrypt.CompareHashAndPassword([]byte(existingUser.Password), []byte(oldPassword))
		if err != nil {
			return errors.New("password lama salah")
		}

		// Hash password baru
		hashedPwd, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
		if err != nil {
			return err
		}
		existingUser.Password = string(hashedPwd)
	}

	// 5. Simpan ke database
	return s.repo.Update(existingUser)
}