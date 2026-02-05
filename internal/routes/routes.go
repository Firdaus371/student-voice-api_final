package routes

import (
	"github.com/Firdaus371/student-voice-api/internal/handler"
	"github.com/Firdaus371/student-voice-api/internal/middleware"
	"github.com/gin-gonic/gin"

	// --- SWAGGER ---
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
	_ "github.com/Firdaus371/student-voice-api/docs" // Folder docs hasil generate swag init
)

// Manual CORS Middleware
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, PATCH, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	}
}

func RegisterRoutes(
	r *gin.Engine,
	aspHandler *handler.AspirationHandler,
	voteHandler *handler.VoteHandler,
	authHandler *handler.AuthHandler,
) {
	r.Use(CORSMiddleware())
	r.Static("/uploads", "./uploads")

	// --- RUTE SWAGGER (BUKU MENU) ---
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	// AUTH ROUTES
	auth := r.Group("/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/verify-otp", authHandler.VerifyOTP)
		auth.POST("/login", authHandler.Login)
		auth.POST("/upload-avatar", middleware.AuthMiddleware(), authHandler.UploadAvatar)
		auth.PUT("/profile", middleware.AuthMiddleware(), authHandler.UpdateProfile)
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