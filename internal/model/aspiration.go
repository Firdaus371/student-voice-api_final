package model

import "time"

type Aspiration struct {
	ID               int       `json:"id"`
	UserID           int       `json:"user_id"`
	UserName         string    `json:"user_name"`
	UserNIM          string    `json:"user_nim"`
	Title            string    `json:"title"`
	Content          string    `json:"content"`
	Category         string    `json:"category"`
	IsAnonymous      bool      `json:"is_anonymous"`
	Status           string    `json:"status"`
	CreatedAt        time.Time `json:"created_at"`
	VoteCount        int       `json:"vote_count"`
	Response         string    `json:"response"`
	ResponseImageURL string    `json:"response_image_url"` // <--- TAMBAHAN BARU
	ImageURLs        []string  `json:"image_urls"`
}