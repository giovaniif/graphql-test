package main

import (
	"encoding/base64"
	"encoding/json"
	"log"
	"net/http"
	"strings"
)

type Coordinates struct {
	Lat float64 `json:"lat"`
	Lng float64 `json:"lng"`
}

type Address struct {
	Street       string      `json:"street"`
	Number       string      `json:"number"`
	Complement   string      `json:"complement"`
	Neighborhood string      `json:"neighborhood"`
	City         string      `json:"city"`
	State        string      `json:"state"`
	ZipCode      string      `json:"zipCode"`
	Country      string      `json:"country"`
	Coordinates  Coordinates `json:"coordinates"`
}

type Preference struct {
	Key   string `json:"key"`
	Value any    `json:"value"`
}

type Metadata struct {
	CreatedAt    string `json:"createdAt"`
	UpdatedAt    string `json:"updatedAt"`
	LastLogin    string `json:"lastLogin"`
	LoginCount   int    `json:"loginCount"`
	AccountTier  string `json:"accountTier"`
	ReferralCode string `json:"referralCode"`
}

type User struct {
	ID             string       `json:"id"`
	Name           string       `json:"name"`
	Email          string       `json:"email"`
	Phone          string       `json:"phone"`
	CPF            string       `json:"cpf"`
	BirthDate      string       `json:"birthDate"`
	Address        Address      `json:"address"`
	Preferences    []Preference `json:"preferences"`
	Metadata       Metadata     `json:"metadata"`
	TelemetryToken string       `json:"telemetryToken"`
}

var telemetryBlob = base64.StdEncoding.EncodeToString(func() []byte {
	b := make([]byte, 3500)
	for i := range b {
		b[i] = 0xAB
	}
	return b
}())

var users = map[string]User{
	"u-1": {
		ID:        "u-1",
		Name:      "Ana Beatriz Costa",
		Email:     "ana.beatriz@example.com",
		Phone:     "+55 11 91234-5678",
		CPF:       "123.456.789-09",
		BirthDate: "1992-04-15",
		Address: Address{
			Street:       "Rua das Flores",
			Number:       "742",
			Complement:   "Apto 31",
			Neighborhood: "Jardim Paulista",
			City:         "São Paulo",
			State:        "SP",
			ZipCode:      "01310-100",
			Country:      "Brasil",
			Coordinates:  Coordinates{Lat: -23.5614, Lng: -46.6561},
		},
		Preferences: []Preference{
			{Key: "newsletter", Value: true},
			{Key: "smsAlerts", Value: false},
			{Key: "language", Value: "pt-BR"},
			{Key: "currency", Value: "BRL"},
			{Key: "theme", Value: "dark"},
		},
		Metadata: Metadata{
			CreatedAt:    "2021-03-10T14:22:00Z",
			UpdatedAt:    "2024-11-01T09:15:00Z",
			LastLogin:    "2025-06-18T08:42:00Z",
			LoginCount:   312,
			AccountTier:  "premium",
			ReferralCode: "ANA2024REF",
		},
		TelemetryToken: telemetryBlob,
	},
	"u-2": {
		ID:        "u-2",
		Name:      "Carlos Eduardo Mendes",
		Email:     "carlos.mendes@example.com",
		Phone:     "+55 21 98765-4321",
		CPF:       "987.654.321-00",
		BirthDate: "1985-11-22",
		Address: Address{
			Street:       "Av. Atlântica",
			Number:       "1500",
			Complement:   "Cobertura",
			Neighborhood: "Copacabana",
			City:         "Rio de Janeiro",
			State:        "RJ",
			ZipCode:      "22021-001",
			Country:      "Brasil",
			Coordinates:  Coordinates{Lat: -22.9707, Lng: -43.1826},
		},
		Preferences: []Preference{
			{Key: "newsletter", Value: false},
			{Key: "smsAlerts", Value: true},
			{Key: "language", Value: "pt-BR"},
			{Key: "currency", Value: "BRL"},
			{Key: "theme", Value: "light"},
		},
		Metadata: Metadata{
			CreatedAt:    "2020-07-01T09:00:00Z",
			UpdatedAt:    "2025-05-15T16:30:00Z",
			LastLogin:    "2025-06-20T11:00:00Z",
			LoginCount:   789,
			AccountTier:  "standard",
			ReferralCode: "CARLOS2020",
		},
		TelemetryToken: telemetryBlob,
	},
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func usersHandler(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/users/")
	if id == "" {
		http.Error(w, `{"error":"missing user id"}`, http.StatusBadRequest)
		return
	}

	user, ok := users[id]
	if !ok {
		http.Error(w, `{"error":"user not found"}`, http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(user)
}

func main() {
	serialized, _ := json.Marshal(users["u-1"])
	log.Printf("User Service starting — payload size for u-1: ~%d bytes", len(serialized))

	mux := http.NewServeMux()
	mux.HandleFunc("/users/", usersHandler)

	log.Println("User Service listening on :3001")
	log.Fatal(http.ListenAndServe(":3001", corsMiddleware(mux)))
}
