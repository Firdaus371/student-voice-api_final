package routes

import (
	"github.com/Firdaus371/student-voice-api/internal/handler"
	"github.com/Firdaus371/student-voice-api/internal/middleware"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func RegisterRoutes(
	r *gin.Engine,
	aspHandler *handler.AspirationHandler,
	voteHandler *handler.VoteHandler,
	authHandler *handler.AuthHandler,
) {
	// CORS
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	r.Use(cors.New(config))

	// STATIC FILES
	r.Static("/uploads", "./uploads")

	// AUTH ROUTES
	auth := r.Group("/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)

		// Protected User Routes
		auth.POST("/upload-avatar", middleware.AuthMiddleware(), authHandler.UploadAvatar)
		
		// RUTE BARU: EDIT PROFILE
		auth.PUT("/profile", middleware.AuthMiddleware(), authHandler.UpdateProfile)

		// Admin Routes
		auth.GET("/users", middleware.AuthMiddleware(), middleware.AdminOnly(), authHandler.GetAllUsers)
		auth.DELETE("/users/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), authHandler.DeleteUser)
	}

	// ASPIRATION ROUTES
	asp := r.Group("/aspirations")
	{
		asp.GET("", aspHandler.GetAll)
		asp.GET("/:id", aspHandler.GetByID)
		asp.GET("/:id/comments", aspHandler.GetComments)
		asp.GET("/stats", aspHandler.GetStats)

		protected := asp.Group("")
		protected.Use(middleware.AuthMiddleware())
		{
			protected.POST("", aspHandler.Create)
			protected.POST("/:id/vote", voteHandler.CreateVote)
			protected.DELETE("/:id/vote", voteHandler.RemoveVote)
			protected.POST("/:id/comments", aspHandler.AddComment)

			admin := protected.Group("")
			admin.Use(middleware.AdminOnly())
			{
				admin.PATCH("/:id/status", aspHandler.UpdateStatus)
				admin.POST("/:id/reply", aspHandler.Reply)
				admin.DELETE("/:id", aspHandler.Delete)
			}
		}
	}
}