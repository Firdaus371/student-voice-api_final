package model

import "time"

type User struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	NIM       string    `json:"nim"`
	Email     string    `json:"email"`
	Password  string    `json:"-"`
	Role      string    `json:"role"`
	AvatarURL string    `json:"avatar_url"`
	Phone     string    `json:"phone"`    // BARU
	Prodi     string    `json:"prodi"`    // BARU
	Gender    string    `json:"gender"`   // BARU
	CreatedAt time.Time `json:"created_at"`
}