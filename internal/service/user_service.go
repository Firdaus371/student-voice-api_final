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
}

type userService struct {
	repo *repository.UserRepository
}

func NewUserService(repo *repository.UserRepository) UserService {
	return &userService{repo: repo}
}

// REGISTER
func (s *userService) Register(user *model.User) error {
	// HASHING PASSWORD (WAJIB)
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

	// COMPARE HASH (WAJIB)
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