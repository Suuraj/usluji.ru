package handlers

import (
	"usluji/internal/service"
)

type Server struct {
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
) *Server {
	return &Server{
		Auth:      auth,
		Orders:    orders,
		Profiles:  profiles,
		Responses: responses,
	}
}
