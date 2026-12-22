package handlers

import (
	"usluji/internal/repository"
	"usluji/internal/service"
)

type Server struct {
	Saved     *repository.SavedOrders
	Auth      *service.AuthService
	Orders    *service.OrderService
	Profiles  *service.ProfileService
	Responses *service.ResponseService
}

func NewServer(
	auth *service.AuthService,
	orders *service.OrderService,
	profiles *service.ProfileService,
	responses *service.ResponseService,
	saved *repository.SavedOrders,
) *Server {
	return &Server{
		Saved:     saved,
		Auth:      auth,
		Orders:    orders,
		Profiles:  profiles,
		Responses: responses,
	}
}
