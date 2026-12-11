
import React, { useState, useRef, useEffect } from "react";
import { enviarContacto } from "./api";
import { useNavigate } from "react-router-dom";

function Contactanos() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [status, setStatus] = useState("");
  const [profilePicture, setProfilePicture] = useState("");

  const [menuVisible, setMenuVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showBook, setShowBook] = useState(false);
  const [bookPos, setBookPos] = useState({ left: 0, top: 0 });

  const menuRef = useRef(null);
  const topBarRef = useRef(null);
  const logoRef = useRef(null);
  const bookRef = useRef(null);

  const BASE_URL = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    if (!token) return;

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      const userEmail = decoded.email || decoded.sub || "";

      if (userEmail) {
        const savedPicture = localStorage.getItem(
          `profilePicture_${userEmail}`
        );

        if (savedPicture) {
          setProfilePicture(savedPicture);
        }
      }
    } catch (error) {
      console.error("Error leyendo token:", error);
    }
  }, [token]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuVisible(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await enviarContacto({ nombre, email, mensaje });

      if (data && (data.message || data.error)) {
        if (data.message && data.message.includes("✅")) {
          setStatus(data.message);
          setNombre("");
          setEmail("");
          setMensaje("");
        } else {
          setStatus(`❌ ${data.message || data.error || "Error"}`);
        }
      } else {
        setStatus("✅ Mensaje enviado correctamente");
        setNombre("");
        setEmail("");
        setMensaje("");
      }
    } catch (err) {
      setStatus("❌ Error al conectar con el servidor");
    }
  };

  const logoClick = () => {
    navigate(token ? "/muro" : "/");
  };

  const activateLogo = () => {
    if (!topBarRef.current || !logoRef.current) {
      setExpanded(true);
      setShowBook(true);
      return;
    }

    const barRect = topBarRef.current.getBoundingClientRect();
    const logoRect = logoRef.current.getBoundingClientRect();

    const left = logoRect.right - barRect.left + 12;
    const top = (barRect.height - 48) / 2;

    setExpanded(true);
    setShowBook(true);
    setBookPos({ left, top });
  };

  const escapeBook = () => {
    if (!topBarRef.current || !bookRef.current || !logoRef.current) return;

    const barRect = topBarRef.current.getBoundingClientRect();
    const bookRect = bookRef.current.getBoundingClientRect();
    const logoRect = logoRef.current.getBoundingClientRect();

    const minLeft = Math.max(logoRect.right - barRect.left + 8, 8);

    const maxLeft = Math.max(
      barRect.width - bookRect.width - 12,
      minLeft + 12
    );

    const randomLeft =
      Math.floor(Math.random() * (maxLeft - minLeft + 1)) + minLeft;

    const top = (barRect.height - bookRect.height) / 2;

    setBookPos({ left: randomLeft, top });
  };

  const handleBookMouseEnter = () => {
    escapeBook();
  };

  const getStoredEmail = () => {
    if (!token) return localStorage.getItem("email") || "";

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      return (
        decoded.email ||
        decoded.sub ||
        localStorage.getItem("email") ||
        ""
      );
    } catch {
      return localStorage.getItem("email") || "";
    }
  };

  const currentEmail = getStoredEmail() || "usuario@mybook.com";

  const fotoUsuario = profilePicture
    ? `${BASE_URL}/uploads/${profilePicture}`
    : "https://cdn-icons-png.flaticon.com/512/847/847969.png";

  const navegarMenu = (ruta) => {
    setMenuVisible(false);
    navigate(ruta);
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    setMenuVisible(false);
    navigate("/");
  };

  return (
    <div
      style={{
        textAlign: "center",
        marginTop: "70px",
        marginLeft: "80px",
        padding: "20px",
        boxSizing: "border-box",
        minHeight: "calc(100vh - 70px)",
      }}
    >
      {/* 🌌 Fondo degradado sin polígonos */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background:
            "radial-gradient(circle at 30% 20%, #0d1b3a 0%, #081326 50%, #01060f 100%)",
          zIndex: -1,
        }}
      ></div>

      {/* 🔵 BARRA SUPERIOR FIJA */}
      <div
        ref={topBarRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          backgroundColor: "#e3f2fd",
          height: "60px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
          zIndex: 1000,
          overflow: "visible",
        }}
      >
        {/* 🔹 Izquierda: LOGO M + texto extendido */}
        <div style={{ position: "relative", display: "flex", alignItems: "left" }}>
          <div
            ref={logoRef}
            onClick={logoClick}
            onMouseEnter={activateLogo}
            style={{
              display: "flex",
              alignItems: "left",
              justifyContent: "flex-start",
              position: "relative",
              width: expanded ? 140 : 40,
              height: 40,
              transition: "width 280ms ease, border-radius 280ms ease",
              borderRadius: expanded ? 20 : "50%",
              backgroundColor: "#0d47a1",
              color: "white",
              cursor: "pointer",
              overflow: "hidden",
              paddingLeft: 0,
              boxSizing: "border-box",
              zIndex: 2,
            }}
          >
            {!expanded && (
              <div
                style={{
                  width: 40,
                  height: 40,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: 22,
                  userSelect: "none",
                  flex: "0 0 40px",
                }}
              >
                M
              </div>
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                paddingLeft: 4,
                paddingRight: 8,
                whiteSpace: "nowrap",
                color: "white",
                fontWeight: "bold",
                fontSize: 18,
                opacity: expanded ? 1 : 0,
                transition: "opacity 220ms ease",
                pointerEvents: "none",
              }}
            >
              MyBook
            </div>
          </div>

          {/* LIBRO ANIMADO */}
          {showBook && (
            <div
              ref={bookRef}
              onMouseEnter={handleBookMouseEnter}
              style={{
                position: "absolute",
                left: bookPos.left,
                top: bookPos.top,
                width: 48,
                height: 48,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition:
                  "left 420ms cubic-bezier(.2,.9,.2,1), top 420ms cubic-bezier(.2,.9,.2,1)",
                zIndex: 1500,
                filter: "drop-shadow(0 6px 18px rgba(63,140,255,0.25))",
                transform: "translateZ(0)",
              }}
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/29/29302.png"
                alt="Libro animado"
                style={{
                  width: "100%",
                  height: "100%",
                  pointerEvents: "auto",
                  cursor: "pointer",
                  animation: "floatBook 1.6s ease-in-out infinite",
                }}
              />
            </div>
          )}
        </div>

        <div></div>

        {/* 🔹 Derecha */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginRight: "40px",
          }}
        >
          <div
            style={{
              fontSize: "26px",
              cursor: "pointer",
              color: "#0d47a1",
            }}
          >
            🔍
          </div>

          <button
            type="button"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#0d47a1",
              fontWeight: "bold",
            }}
          >
            👥 Mis Contactos
          </button>

          <button
            type="button"
            onClick={() => navigate("/mybookplace")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#0d47a1",
              fontWeight: "bold",
            }}
          >
            🛍️ MyBookPlace
          </button>

          {/* ⚙️ MENÚ DE CONFIGURACIÓN */}
          <div style={{ position: "relative" }} ref={menuRef}>
            <button
              type="button"
              aria-label="Abrir menú de configuración"
              aria-expanded={menuVisible}
              onClick={() => setMenuVisible((visible) => !visible)}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                fontSize: "22px",
                cursor: "pointer",
                color: "#0d47a1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ⚙️
            </button>

            {menuVisible && (
              <div
                style={{
                  position: "absolute",
                  top: "35px",
                  right: 0,
                  backgroundColor: "#ffffff",
                  color: "#263445",
                  borderRadius: "8px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                  width: "220px",
                  zIndex: 2000,
                  padding: "10px",
                  boxSizing: "border-box",
                  textAlign: "left",
                }}
              >
                <div
                  style={{
                    textAlign: "center",
                    borderBottom: "1px solid #ddd",
                    paddingBottom: "8px",
                    color: "#263445",
                  }}
                >
                  <img
                    src={fotoUsuario}
                    alt="Usuario"
                    style={{
                      width: "50px",
                      height: "50px",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />

                  <p
                    style={{
                      fontSize: "14px",
                      color: "#555",
                      margin: "5px 0 4px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {currentEmail}
                  </p>
                </div>

                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    display: "block",
                    color: "#263445",
                  }}
                >
                  <li
                    onClick={() => navegarMenu("/profile")}
                    style={{
                      display: "block",
                      padding: "10px 8px",
                      cursor: "pointer",
                      color: "#263445",
                      fontSize: "14px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    Perfil
                  </li>

                  <li
                    onClick={() => navegarMenu("/contactanos")}
                    style={{
                      display: "block",
                      padding: "10px 8px",
                      cursor: "pointer",
                      color: "#263445",
                      fontSize: "14px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    Contáctanos
                  </li>

                  <li
                    onClick={() => navegarMenu("/chat")}
                    style={{
                      display: "block",
                      padding: "10px 8px",
                      cursor: "pointer",
                      color: "#263445",
                      fontSize: "14px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    Chat
                  </li>

                  <li
                    style={{
                      display: "block",
                      padding: "10px 8px",
                      cursor: "pointer",
                      color: "#263445",
                      fontSize: "14px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    Configuración
                  </li>

                  <li
                    style={{
                      display: "block",
                      padding: "10px 8px",
                      cursor: "pointer",
                      color: "#263445",
                      fontSize: "14px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    Ayuda
                  </li>

                  <li
                    onClick={cerrarSesion}
                    style={{
                      display: "block",
                      padding: "10px 8px",
                      color: "red",
                      cursor: "pointer",
                      fontSize: "14px",
                      backgroundColor: "#ffffff",
                      borderTop: "1px solid #ddd",
                    }}
                  >
                    Salir
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Animación del libro */}
      <style>
        {`@keyframes floatBook {
            0% { transform: translateY(0); }
            50% { transform: translateY(-6px); }
            100% { transform: translateY(0); }
        }`}
      </style>

      {/* 🔹 BARRA LATERAL FIJA CON ICONOS */}
      <div
        style={{
          position: "fixed",
          top: "60px",
          left: 0,
          width: "65px",
          height: "100vh",
          background: "rgba(255, 255, 255, 0.2)",
          backgroundImage:
            "linear-gradient(to right, rgba(220, 235, 255, 0.55) 0%, rgba(190, 210, 235, 0.32) 20%, rgba(120, 150, 185, 0.12) 55%, rgba(30, 45, 65, 0) 100%)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderRight: "1px solid rgba(255, 255, 255, 0.3)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: "25px",
          zIndex: 900,
        }}
      >
        {[
          {
            title: "Google",
            url: "https://www.google.com",
            icon: "https://www.google.com/favicon.ico",
          },
          {
            title: "YouTube",
            url: "https://www.youtube.com",
            icon: "https://cdn-icons-png.flaticon.com/512/1384/1384060.png",
          },
          {
            title: "Spotify",
            url: "https://open.spotify.com",
            icon: "https://cdn-icons-png.flaticon.com/512/174/174872.png",
          },
          {
            title: "Noticias",
            url: "https://news.google.com",
            icon: "https://cdn-icons-png.flaticon.com/512/2965/2965879.png",
          },
          {
            title: "Clima",
            url: "https://weather.com",
            icon: "https://cdn-icons-png.flaticon.com/512/1163/1163661.png",
          },
          {
            title: "Juegos (Poki)",
            url: "https://poki.com/es",
            icon: "https://cdn-icons-png.flaticon.com/512/1048/1048953.png",
          },
        ].map((item, index) => (
          <a
            key={index}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title={item.title}
            style={{
              width: "40px",
              height: "40px",
              marginBottom: "25px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 0.3s ease, filter 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.3)";
              e.currentTarget.style.filter = "drop-shadow(0 0 6px white)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.filter = "none";
            }}
          >
            <img
              src={item.icon}
              alt={item.title}
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                objectFit: "contain",
              }}
            />
          </a>
        ))}
      </div>

      {/* 📨 RECTÁNGULO PRINCIPAL: TÍTULO A LA IZQUIERDA Y FORMULARIO A LA DERECHA */}
      <div
        style={{
          width: "100%",
          maxWidth: "1150px",
          minHeight: "390px",
          margin: "35px auto 30px",
          padding: "35px 40px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "40px",
          background:
            "linear-gradient(135deg, rgba(20, 48, 86, 0.94), rgba(5, 17, 38, 0.94))",
          border: "1px solid rgba(173, 216, 255, 0.35)",
          borderRadius: "18px",
          boxShadow: "0 12px 35px rgba(0, 0, 0, 0.35)",
          textAlign: "left",
        }}
      >
        {/* LADO IZQUIERDO */}
        <div
          style={{
            flex: "1 1 42%",
            minWidth: "230px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "15px 10px",
          }}
        >
          <h1
            onClick={logoClick}
            style={{
              color: "white",
              fontSize: "clamp(22px, 2.3vw, 30px)",
              lineHeight: 1.2,
              margin: "0 0 25px 0",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            MyBook - Contáctanos
          </h1>

          <a
            href="https://wa.me/573233694655"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "#8ed8ff",
              fontSize: "17px",
              textDecoration: "underline",
              fontWeight: "500",
            }}
          >
            Escríbenos por WhatsApp 📱
          </a>
        </div>

        {/* LADO DERECHO: FORMULARIO */}
        <div
          style={{
            flex: "1 1 58%",
            minWidth: "280px",
            padding: "25px",
            boxSizing: "border-box",
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(255, 255, 255, 0.16)",
            borderRadius: "14px",
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              textAlign: "left",
              color: "white",
            }}
          >
            <label
              htmlFor="contacto-nombre"
              style={{ color: "white", fontWeight: "600" }}
            >
              Nombre:
            </label>

            <input
              id="contacto-nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "12px",
                boxSizing: "border-box",
                border: "1px solid rgba(255,255,255,0.35)",
                borderRadius: "7px",
                backgroundColor: "rgba(255,255,255,0.95)",
                color: "#17243a",
                fontSize: "15px",
                outline: "none",
              }}
            />

            <label
              htmlFor="contacto-email"
              style={{ color: "white", fontWeight: "600" }}
            >
              Correo:
            </label>

            <input
              id="contacto-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "12px",
                boxSizing: "border-box",
                border: "1px solid rgba(255,255,255,0.35)",
                borderRadius: "7px",
                backgroundColor: "rgba(255,255,255,0.95)",
                color: "#17243a",
                fontSize: "15px",
                outline: "none",
              }}
            />

            <label
              htmlFor="contacto-mensaje"
              style={{ color: "white", fontWeight: "600" }}
            >
              Mensaje:
            </label>

            <textarea
              id="contacto-mensaje"
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              rows={5}
              required
              style={{
                width: "100%",
                padding: "12px",
                boxSizing: "border-box",
                border: "1px solid rgba(255,255,255,0.35)",
                borderRadius: "7px",
                backgroundColor: "rgba(255,255,255,0.95)",
                color: "#17243a",
                fontSize: "15px",
                resize: "vertical",
                outline: "none",
                fontFamily: "inherit",
              }}
            />

            <button
              type="submit"
              style={{
                alignSelf: "flex-start",
                marginTop: "8px",
                padding: "12px 30px",
                border: "none",
                borderRadius: "8px",
                background: "linear-gradient(135deg, #1976d2, #42a5f5)",
                color: "white",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
              }}
            >
              Enviar
            </button>

            <p
              style={{
                color: "lightblue",
                margin: "5px 0 0",
                minHeight: "22px",
                overflowWrap: "anywhere",
              }}
            >
              {status}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Contactanos;
