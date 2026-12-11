import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

const socket = io("https://mybook-7a9s.onrender.com", {
  transports: ["websocket"],
  withCredentials: true,
});

function Chat() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email") || "";
  const chatName =
    localStorage.getItem("chatName") ||
    email ||
    "Usuario Actual";
  const BASE_URL = process.env.REACT_APP_BACKEND_URL;

  const [usuarios, setUsuarios] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [profilePicture, setProfilePicture] = useState("");

  const [menuVisible, setMenuVisible] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const [expanded, setExpanded] = useState(false);
  const [showBook, setShowBook] = useState(false);
  const [bookPos, setBookPos] = useState({ left: 0, top: 0 });

  const menuRef = useRef(null);
  const sidebarRef = useRef(null);
  const topBarRef = useRef(null);
  const logoRef = useRef(null);
  const bookRef = useRef(null);

  // Redirigir si no hay token
  useEffect(() => {
    if (!token) navigate("/");
  }, [token, navigate]);

  // Cargar foto de perfil
  useEffect(() => {
    if (email) {
      const savedPicture = localStorage.getItem(`profilePicture_${email}`);
      if (savedPicture) setProfilePicture(savedPicture);
    }
  }, [email]);

  // Conexión inicial
  useEffect(() => {
    socket.emit("usuarioConectado", chatName);

    socket.on("usuariosActivos", (lista) => {
      setUsuarios(lista.filter((u) => u.name !== chatName));
    });

    socket.on("recibirMensaje", (data) => {
      setMensajes((prev) => [...prev, { ...data, recibido: true }]);
    });

    return () => {
      socket.off("usuariosActivos");
      socket.off("recibirMensaje");
    };
  }, [chatName]);

  const logoClick = () => {
    navigate("/muro");
  };

  const handleEnviar = () => {
    if (!mensaje.trim() || !usuarioSeleccionado) return;

    const nuevoMensaje = {
      autor: chatName,
      receptor: usuarioSeleccionado.name,
      texto: mensaje,
    };

    // Emitir mensaje privado
    socket.emit("enviarMensaje", nuevoMensaje);

    // Mostrarlo en mi chat local
    setMensajes((prev) => [
      ...prev,
      { ...nuevoMensaje, recibido: false },
    ]);

    setMensaje("");
  };

  // 🔹 Cerrar menú y barra lateral si haces clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuVisible(false);
      }

      if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setSidebarVisible(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 🔹 Activar logo y mostrar libro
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

  // 🔹 El libro escapa a una posición aleatoria dentro de la barra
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

  return (
    <div style={{ textAlign: "center", marginTop: "70px", marginLeft: "80px" }}>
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
        {/* 🔹 Izquierda: LOGO M + texto extendido + libro animado */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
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

          {/* 🔹 LIBRO ANIMADO */}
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
                filter:
                  "drop-shadow(0 6px 18px rgba(63,140,255,0.25))",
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

          <div style={{ position: "relative" }} ref={menuRef}>
            <span
              onClick={() => setMenuVisible(!menuVisible)}
              style={{
                fontSize: "22px",
                cursor: "pointer",
                color: "#0d47a1",
              }}
            >
              ⚙️
            </span>

            {menuVisible && (
              <div
                style={{
                  position: "absolute",
                  top: "35px",
                  right: 0,
                  backgroundColor: "white",
                  borderRadius: "8px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                  width: "220px",
                  zIndex: 2000,
                  padding: "10px",
                }}
              >
                <div
                  style={{
                    textAlign: "center",
                    borderBottom: "1px solid #ddd",
                    paddingBottom: "8px",
                  }}
                >
                  {profilePicture && (
                    <img
                      src={`${BASE_URL}/uploads/${profilePicture}`}
                      alt="Perfil"
                      style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        display: "block",
                        margin: "0 auto 8px",
                      }}
                    />
                  )}

                  <p
                    style={{
                      fontSize: "14px",
                      color: "#555",
                      margin: "8px 0",
                    }}
                  >
                    {localStorage.getItem("email") ||
                      "usuario@mybook.com"}
                  </p>
                </div>

                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                  }}
                >
                  <li
                    style={{ padding: "8px", cursor: "pointer" }}
                    onClick={() => navigate("/profile")}
                  >
                    Perfil
                  </li>

                  <li
                    style={{ padding: "8px", cursor: "pointer" }}
                    onClick={() => navigate("/contactanos")}
                  >
                    Contáctanos
                  </li>

                  <li
                    style={{ padding: "8px", cursor: "pointer" }}
                    onClick={() => navigate("/chat")}
                  >
                    Chat
                  </li>

                  <li
                    style={{ padding: "8px", cursor: "pointer" }}
                  >
                    Configuración
                  </li>

                  <li
                    style={{ padding: "8px", cursor: "pointer" }}
                  >
                    Ayuda
                  </li>

                  <li
                    onClick={() => {
                      localStorage.removeItem("token");
                      navigate("/");
                    }}
                    style={{
                      padding: "8px",
                      color: "red",
                      cursor: "pointer",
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

      {/* 🔹 Animación del libro */}
      <style>
        {`@keyframes floatBook {
          0% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
          100% { transform: translateY(0); }
        }`}
      </style>

      {/* 🔹 BARRA LATERAL FIJA CON ICONOS */}
      <div
        ref={sidebarRef}
        style={{
          position: "fixed",
          top: "60px",
          left: 0,
          width: "65px",
          height: "100vh",
          background: "rgba(255, 255, 255, 0.2)",
          backgroundImage: "linear-gradient(to right, rgba(220, 235, 255, 0.55) 0%, rgba(190, 210, 235, 0.32) 20%, rgba(120, 150, 185, 0.12) 55%, rgba(30, 45, 65, 0) 100%)",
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

      {/* LOGO MyBook azul centrado */}
      <h1>
        <span
          onClick={logoClick}
          style={{
            color: "blue",
            cursor: "pointer",
            textDecoration: "none",
            fontSize: "36px",
          }}
        >
          MyBook
        </span>
      </h1>

      <h2 style={{ color: "blue" }}>💬 Chat en tiempo real</h2>

      {/* Contenedor principal */}
      <div
        style={{
          display: "flex",
          color: "blue",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: "20px",
          marginTop: "20px",
        }}
      >
        {/* Lista de usuarios conectados */}
        <div
          style={{
            width: "200px",
            border: "1px solid #ccc",
            borderRadius: "10px",
            padding: "10px",
            backgroundColor: "#f2f2f2",
            textAlign: "left",
            height: "400px",
            overflowY: "auto",
          }}
        >
          <h3>Usuarios conectados</h3>
          {usuarios.length === 0 && (
            <p style={{ color: "#777" }}>
              No hay otros usuarios aún
            </p>
          )}

          {usuarios.map((u) => (
            <div
              key={u.id}
              onClick={() => setUsuarioSeleccionado(u)}
              style={{
                padding: "8px",
                marginBottom: "5px",
                borderRadius: "6px",
                cursor: "pointer",
                backgroundColor:
                  usuarioSeleccionado?.id === u.id
                    ? "#007bff"
                    : "#fff",
                color:
                  usuarioSeleccionado?.id === u.id
                    ? "white"
                    : "black",
              }}
            >
              {u.name}
            </div>
          ))}
        </div>

        {/* Ventana de chat */}
        <div
          style={{
            border: "1px solid #ccc",
            borderRadius: "10px",
            padding: "10px",
            width: "60%",
            height: "400px",
            overflowY: "auto",
            backgroundColor: "#fafafa",
            textAlign: "left",
          }}
        >
          {usuarioSeleccionado ? (
            <>
              <h3 style={{ textAlign: "center" }}>
                💭 Conversación con{" "}
                <span style={{ color: "blue" }}>
                  {usuarioSeleccionado.name}
                </span>
              </h3>

              {mensajes
                .filter(
                  (m) =>
                    (m.autor === chatName &&
                      m.receptor ===
                        usuarioSeleccionado.name) ||
                    (m.autor === usuarioSeleccionado.name &&
                      m.receptor === chatName)
                )
                .map((msg, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: msg.recibido
                        ? "flex-start"
                        : "flex-end",
                      margin: "8px 0",
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: msg.recibido
                          ? "#e0e0e0"
                          : "#007bff",
                        color: msg.recibido
                          ? "black"
                          : "white",
                        padding: "10px",
                        borderRadius: "12px",
                        maxWidth: "70%",
                      }}
                    >
                      {msg.texto}
                    </div>
                  </div>
                ))}
            </>
          ) : (
            <p
              style={{
                color: "#777",
                textAlign: "center",
              }}
            >
              Selecciona un usuario para comenzar el chat 👆
            </p>
          )}
        </div>
      </div>

      {/* Campo de texto y botón */}
      <div style={{ marginTop: "20px" }}>
        <input
          type="text"
          value={mensaje}
          placeholder="Escribe un mensaje..."
          onChange={(e) => setMensaje(e.target.value)}
          style={{ width: "60%", padding: "8px" }}
          disabled={!usuarioSeleccionado}
        />

        <button
          onClick={handleEnviar}
          style={{
            marginLeft: "10px",
            padding: "8px 16px",
            cursor: usuarioSeleccionado
              ? "pointer"
              : "not-allowed",
            backgroundColor: usuarioSeleccionado
              ? "blue"
              : "gray",
            color: "white",
            border: "none",
            borderRadius: "5px",
          }}
          disabled={!usuarioSeleccionado}
        >
          Enviar
        </button>
      </div>
    </div>
  );
}

export default Chat;