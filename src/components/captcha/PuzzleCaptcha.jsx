import React, { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import EastIcon from "@mui/icons-material/East";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import ExtensionIcon from "@mui/icons-material/Extension";
import { useThemeConfig } from "../../context/themeHooks.js";

// Draw organic jigsaw puzzle path on canvas
const drawPuzzlePath = (ctx, x, y, size = 42, r = 8) => {
  ctx.beginPath();
  ctx.moveTo(x, y);

  // Top edge (protruding tab)
  ctx.lineTo(x + size * 0.35, y);
  ctx.bezierCurveTo(
    x + size * 0.35, y - r * 1.4,
    x + size * 0.65, y - r * 1.4,
    x + size * 0.65, y
  );
  ctx.lineTo(x + size, y);

  // Right edge (protruding tab)
  ctx.lineTo(x + size, y + size * 0.35);
  ctx.bezierCurveTo(
    x + size + r * 1.4, y + size * 0.35,
    x + size + r * 1.4, y + size * 0.65,
    x + size, y + size * 0.65
  );
  ctx.lineTo(x + size, y + size);

  // Bottom edge (indented tab)
  ctx.lineTo(x + size * 0.65, y + size);
  ctx.bezierCurveTo(
    x + size * 0.65, y + size - r * 1.4,
    x + size * 0.35, y + size - r * 1.4,
    x + size * 0.35, y + size
  );
  ctx.lineTo(x, y + size);

  // Left edge (indented tab)
  ctx.lineTo(x, y + size * 0.65);
  ctx.bezierCurveTo(
    x + r * 1.4, y + size * 0.65,
    x + r * 1.4, y + size * 0.35,
    x, y + size * 0.35
  );
  ctx.lineTo(x, y);

  ctx.closePath();
};

// Procedural background drawing themes
const BACKGROUND_THEMES = [
  // 0: Sunset Glow
  (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#ff7e5f");
    grad.addColorStop(0.5, "#feb47b");
    grad.addColorStop(1, "#86416b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Sun
    const sunGrad = ctx.createRadialGradient(w * 0.75, h * 0.4, 4, w * 0.75, h * 0.4, 38);
    sunGrad.addColorStop(0, "rgba(255, 255, 240, 0.95)");
    sunGrad.addColorStop(0.4, "rgba(255, 220, 150, 0.8)");
    sunGrad.addColorStop(1, "rgba(255, 120, 80, 0)");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.75, h * 0.4, 38, 0, Math.PI * 2);
    ctx.fill();

    // Mountains
    ctx.fillStyle = "rgba(65, 25, 60, 0.65)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.2, h * 0.55);
    ctx.lineTo(w * 0.45, h * 0.85);
    ctx.lineTo(w * 0.7, h * 0.5);
    ctx.lineTo(w, h * 0.8);
    ctx.lineTo(w, h);
    ctx.fill();

    ctx.fillStyle = "rgba(40, 15, 45, 0.9)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.3, h * 0.7);
    ctx.lineTo(w * 0.55, h);
    ctx.lineTo(w * 0.85, h * 0.65);
    ctx.lineTo(w, h * 0.85);
    ctx.lineTo(w, h);
    ctx.fill();
  },

  // 1: Cyber Neon Night
  (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.6, "#1e1b4b");
    grad.addColorStop(1, "#312e81");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Nebula glow
    const nebGrad = ctx.createRadialGradient(w * 0.4, h * 0.5, 10, w * 0.4, h * 0.5, 70);
    nebGrad.addColorStop(0, "rgba(236, 72, 153, 0.45)");
    nebGrad.addColorStop(0.6, "rgba(99, 102, 241, 0.25)");
    nebGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = nebGrad;
    ctx.beginPath();
    ctx.arc(w * 0.4, h * 0.5, 70, 0, Math.PI * 2);
    ctx.fill();

    // Tech grid lines
    ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
    ctx.lineWidth = 1;
    for (let x = 15; x < w; x += 25) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 15; y < h; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  },

  // 2: Ocean Twilight
  (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0284c7");
    grad.addColorStop(0.5, "#0d9488");
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Light ripples
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(w * (0.15 + i * 0.15), h * (0.3 + (i % 3) * 0.2), 35, 8, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  // 3: Aurora Emerald
  (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#064e3b");
    grad.addColorStop(0.5, "#047857");
    grad.addColorStop(1, "#022c22");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Aurora stream
    const aurGrad = ctx.createLinearGradient(0, 0, w, h);
    aurGrad.addColorStop(0, "rgba(52, 211, 153, 0.5)");
    aurGrad.addColorStop(0.5, "rgba(96, 165, 250, 0.35)");
    aurGrad.addColorStop(1, "rgba(167, 139, 250, 0.2)");
    ctx.fillStyle = aurGrad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.2);
    ctx.bezierCurveTo(w * 0.3, h * 0.05, w * 0.6, h * 0.45, w, h * 0.15);
    ctx.lineTo(w, h * 0.65);
    ctx.bezierCurveTo(w * 0.6, h * 0.85, w * 0.3, h * 0.4, 0, h * 0.6);
    ctx.closePath();
    ctx.fill();
  },
];

const CANVAS_WIDTH = 300;
const CANVAS_HEIGHT = 150;
const PIECE_SIZE = 42;
const TAB_RADIUS = 8;
const TOLERANCE = 10; // Allowable difference in pixels (forgiving and accurate)

const PuzzleCaptcha = ({
  formRef,
  resetCaptcha,
  onSuccess,
  label = "Verify you are human",
}) => {
  const { themeConfig } = useThemeConfig();
  const containerRef = useRef(null);
  const mainCanvasRef = useRef(null);
  const pieceCanvasRef = useRef(null);
  const offscreenCanvasRef = useRef(null);

  const [themeIndex, setThemeIndex] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 160, y: 50 });
  const targetPosRef = useRef({ x: 160, y: 50 });
  const [sliderX, setSliderX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState("IDLE"); // 'IDLE' | 'DRAGGING' | 'SUCCESS' | 'ERROR'
  const [errorMessage, setErrorMessage] = useState("");

  const startDragXRef = useRef(0);
  const currentSliderXRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isMountedRef = useRef(false);
  const prevResetCaptchaRef = useRef(resetCaptcha);

  // Maximum movement ranges
  const sliderTrackWidth = CANVAS_WIDTH;
  const thumbWidth = 44;
  const maxSliderDistance = sliderTrackWidth - thumbWidth;

  // Initialize or re-render puzzle
  const initPuzzle = useCallback((forceClear = false) => {
    setStatus("IDLE");
    setSliderX(0);
    currentSliderXRef.current = 0;
    setErrorMessage("");

    // Clear formRef verification only on reset or unverified
    if (formRef && (forceClear || status !== "SUCCESS")) {
      if (typeof formRef === "function") {
        formRef(null);
      } else if (formRef.current) {
        delete formRef.current.captcha;
        delete formRef.current.captchaID;
        formRef.current.isVerified = false;
      }
    }

    // Generate random target within safe bounds
    const randX = Math.floor(Math.random() * (CANVAS_WIDTH - PIECE_SIZE - 90)) + 75;
    const randY = Math.floor(Math.random() * (CANVAS_HEIGHT - PIECE_SIZE - 30)) + 15;
    targetPosRef.current = { x: randX, y: randY };
    setTargetPos({ x: randX, y: randY });

    const mainCanvas = mainCanvasRef.current;
    const pieceCanvas = pieceCanvasRef.current;
    if (!mainCanvas || !pieceCanvas) return;

    const mainCtx = mainCanvas.getContext("2d");
    const pieceCtx = pieceCanvas.getContext("2d");

    // 1. Draw clean background onto an offscreen canvas
    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement("canvas");
      offscreenCanvasRef.current.width = CANVAS_WIDTH;
      offscreenCanvasRef.current.height = CANVAS_HEIGHT;
    }
    const offscreenCtx = offscreenCanvasRef.current.getContext("2d");
    const drawBg = BACKGROUND_THEMES[themeIndex % BACKGROUND_THEMES.length];
    drawBg(offscreenCtx, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 2. Render background to main canvas
    mainCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    mainCtx.drawImage(offscreenCanvasRef.current, 0, 0);

    // 3. Draw Cutout Slot on main canvas at target (randX, randY)
    mainCtx.save();
    drawPuzzlePath(mainCtx, randX, randY, PIECE_SIZE, TAB_RADIUS);
    mainCtx.fillStyle = "rgba(10, 15, 30, 0.72)";
    mainCtx.fill();
    mainCtx.lineWidth = 2;
    mainCtx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    mainCtx.setLineDash([4, 3]);
    mainCtx.stroke();
    mainCtx.restore();

    // 4. Render the Puzzle Piece onto the floating piece canvas
    const pieceBoxSize = PIECE_SIZE + TAB_RADIUS * 3;
    pieceCanvas.width = pieceBoxSize;
    pieceCanvas.height = pieceBoxSize;
    pieceCtx.clearRect(0, 0, pieceBoxSize, pieceBoxSize);

    const pad = TAB_RADIUS * 1.5;
    pieceCtx.save();
    drawPuzzlePath(pieceCtx, pad, pad, PIECE_SIZE, TAB_RADIUS);
    pieceCtx.clip();
    // Copy the exact slice from the offscreen original image
    pieceCtx.drawImage(
      offscreenCanvasRef.current,
      randX,
      randY,
      PIECE_SIZE + TAB_RADIUS * 2,
      PIECE_SIZE + TAB_RADIUS * 2,
      pad,
      pad,
      PIECE_SIZE + TAB_RADIUS * 2,
      PIECE_SIZE + TAB_RADIUS * 2
    );
    pieceCtx.restore();

    // Outline and drop shadow around the puzzle piece
    pieceCtx.save();
    drawPuzzlePath(pieceCtx, pad, pad, PIECE_SIZE, TAB_RADIUS);
    pieceCtx.lineWidth = 2;
    pieceCtx.strokeStyle = "#ffffff";
    pieceCtx.shadowColor = "rgba(0, 0, 0, 0.7)";
    pieceCtx.shadowBlur = 6;
    pieceCtx.stroke();
    pieceCtx.restore();
  }, [formRef, themeIndex, status]);

  // Trigger init on mount, theme change, or resetCaptcha prop change
  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      initPuzzle();
      return;
    }
    if (resetCaptcha !== prevResetCaptchaRef.current) {
      prevResetCaptchaRef.current = resetCaptcha;
      initPuzzle(true);
    }
  }, [initPuzzle, resetCaptcha]);

  useEffect(() => {
    if (isMountedRef.current) {
      initPuzzle(true);
    }
  }, [themeIndex]);

  const handleRefresh = (e) => {
    e?.stopPropagation();
    setThemeIndex((prev) => prev + 1);
  };

  // Convert slider position to piece position
  const currentPieceX = (sliderX / maxSliderDistance) * (CANVAS_WIDTH - PIECE_SIZE - 12);

  // Mouse & Touch Event Handlers
  const handleDragStart = (e) => {
    if (status === "SUCCESS") return;
    const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    startDragXRef.current = clientX - currentSliderXRef.current;
    isDraggingRef.current = true;
    setIsDragging(true);
    setStatus("DRAGGING");
    setErrorMessage("");
  };

  const handleDragMove = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;
      const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
      const deltaX = clientX - startDragXRef.current;
      const newX = Math.max(0, Math.min(maxSliderDistance, deltaX));
      currentSliderXRef.current = newX;
      setSliderX(newX);
    },
    [maxSliderDistance]
  );

  const handleDragEnd = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    const currentTargetX = targetPosRef.current.x;
    const finalPieceX =
      (currentSliderXRef.current / maxSliderDistance) * (CANVAS_WIDTH - PIECE_SIZE - 12);
    const diff = Math.abs(finalPieceX - currentTargetX);

    if (diff <= TOLERANCE) {
      // SUCCESS!
      setStatus("SUCCESS");
      // Snap piece directly to target position
      const exactSliderX = (currentTargetX / (CANVAS_WIDTH - PIECE_SIZE - 12)) * maxSliderDistance;
      setSliderX(exactSliderX);
      currentSliderXRef.current = exactSliderX;

      // Populate formRef so form submission succeeds
      if (formRef) {
        if (typeof formRef === "function") {
          formRef({
            captcha: "VALIDATED",
            captchaID: "PUZZLE_CAPTCHA",
            isVerified: true,
          });
        } else if (formRef.current !== undefined) {
          formRef.current.captcha = "VALIDATED";
          formRef.current.captchaID = "PUZZLE_CAPTCHA";
          formRef.current.isVerified = true;
        }
      }

      if (onSuccess) {
        onSuccess({
          captcha: "VALIDATED",
          captchaID: "PUZZLE_CAPTCHA",
          isVerified: true,
        });
      }
    } else {
      // FAILED
      setStatus("ERROR");
      setErrorMessage("Verification failed. Try again.");
      if (formRef) {
        if (typeof formRef === "function") {
          formRef(null);
        } else if (formRef.current) {
          delete formRef.current.captcha;
          delete formRef.current.captchaID;
          formRef.current.isVerified = false;
        }
      }

      // Reset after 700ms and refresh position
      setTimeout(() => {
        setThemeIndex((p) => p + 1);
      }, 700);
    }
  }, [formRef, maxSliderDistance, onSuccess]);

  // Global listeners for smooth dragging outside thumb bounds
  useEffect(() => {
    const onMove = (e) => {
      if (isDraggingRef.current) {
        if (e.cancelable) e.preventDefault();
        handleDragMove(e);
      }
    };
    const onEnd = () => {
      if (isDraggingRef.current) {
        handleDragEnd();
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onEnd);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onEnd);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  }, [handleDragMove, handleDragEnd]);

  // Color schemes based on status
  const getTrackBg = () => {
    if (status === "SUCCESS") return "rgba(34, 197, 94, 0.15)";
    if (status === "ERROR") return "rgba(239, 68, 68, 0.15)";
    return themeConfig?.colors?.background?.neutral || "#f1f5f9";
  };

  const getThumbBg = () => {
    if (status === "SUCCESS") return "#22c55e";
    if (status === "ERROR") return "#ef4444";
    return themeConfig?.colors?.primary?.main || "#2563eb";
  };

  const getBorderColor = () => {
    if (status === "SUCCESS") return "#22c55e";
    if (status === "ERROR") return "#ef4444";
    return "rgba(0, 0, 0, 0.12)";
  };

  return (
    <Box
      ref={containerRef}
      sx={{
        width: "100%",
        maxWidth: `${CANVAS_WIDTH}px`,
        mx: "auto",
        my: 1.5,
        userSelect: "none",
      }}
    >
      {/* Label Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography
          variant="subtitle2"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            fontWeight: 600,
            fontSize: "0.85rem",
            color: themeConfig?.colors?.text?.primary || "inherit",
          }}
        >
          <ExtensionIcon sx={{ fontSize: 18, color: themeConfig?.colors?.primary?.main || "#2563eb" }} />
          {label} <span style={{ color: "#ef4444" }}>*</span>
        </Typography>

        {status === "SUCCESS" ? (
          <Typography
            variant="caption"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: "#22c55e",
              fontWeight: 700,
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 16 }} /> Verified
          </Typography>
        ) : (
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Drag slider to match
          </Typography>
        )}
      </Box>

      {/* Main Puzzle Area Card */}
      <Box
        sx={{
          position: "relative",
          width: `${CANVAS_WIDTH}px`,
          height: `${CANVAS_HEIGHT}px`,
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 6px 18px rgba(0, 0, 0, 0.12)",
          border: `1px solid ${getBorderColor()}`,
          transition: "border-color 0.3s ease",
          bgcolor: "#0f172a",
        }}
      >
        {/* Main Canvas with Cutout */}
        <canvas
          ref={mainCanvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{ display: "block", width: "100%", height: "100%" }}
        />

        {/* Draggable Puzzle Piece Canvas */}
        <Box
          sx={{
            position: "absolute",
            top: targetPos.y - TAB_RADIUS * 1.5,
            left: currentPieceX - TAB_RADIUS * 1.5,
            pointerEvents: "none",
            zIndex: 4,
            transition: isDragging ? "none" : "left 0.25s ease-out",
          }}
        >
          <canvas ref={pieceCanvasRef} style={{ display: "block" }} />
        </Box>

        {/* Refresh Action Button */}
        <Tooltip title="Refresh puzzle" arrow>
          <IconButton
            size="small"
            onClick={handleRefresh}
            disabled={status === "SUCCESS"}
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              zIndex: 5,
              bgcolor: "rgba(0, 0, 0, 0.55)",
              backdropFilter: "blur(4px)",
              color: "#ffffff",
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.8)",
                color: "#38bdf8",
              },
            }}
          >
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        {/* Success Overlay Banner */}
        {status === "SUCCESS" && (
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              py: 0.5,
              bgcolor: "rgba(34, 197, 94, 0.9)",
              color: "#ffffff",
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              fontSize: "0.8rem",
              fontWeight: 700,
              zIndex: 6,
              backdropFilter: "blur(4px)",
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 16 }} /> Verification Passed!
          </Box>
        )}

        {/* Error Overlay Banner */}
        {status === "ERROR" && (
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              py: 0.5,
              bgcolor: "rgba(239, 68, 68, 0.9)",
              color: "#ffffff",
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              fontSize: "0.8rem",
              fontWeight: 600,
              zIndex: 6,
              backdropFilter: "blur(4px)",
            }}
          >
            <ErrorOutlineIcon sx={{ fontSize: 16 }} /> Try again
          </Box>
        )}
      </Box>

      {/* Slider Track and Thumb */}
      <Box
        sx={{
          position: "relative",
          width: `${CANVAS_WIDTH}px`,
          height: "44px",
          mt: 1.5,
          borderRadius: "22px",
          bgcolor: getTrackBg(),
          border: `1px solid ${getBorderColor()}`,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          boxShadow: "inset 0 1px 3px rgba(0,0,0,0.08)",
          transition: "all 0.3s ease",
        }}
      >
        {/* Filled Progress bar */}
        <Box
          sx={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${sliderX + thumbWidth / 2}px`,
            bgcolor:
              status === "SUCCESS"
                ? "rgba(34, 197, 94, 0.3)"
                : status === "ERROR"
                ? "rgba(239, 68, 68, 0.3)"
                : "rgba(37, 99, 235, 0.15)",
            transition: isDragging ? "none" : "width 0.25s ease-out",
          }}
        />

        {/* Track Guidance Text */}
        <Typography
          variant="body2"
          sx={{
            width: "100%",
            textAlign: "center",
            fontWeight: 600,
            fontSize: "0.82rem",
            color:
              status === "SUCCESS"
                ? "#15803d"
                : status === "ERROR"
                ? "#b91c1c"
                : "text.secondary",
            zIndex: 1,
            pointerEvents: "none",
            pl: `${thumbWidth * 0.7}px`,
          }}
        >
          {status === "SUCCESS"
            ? "Verification Successful!"
            : status === "ERROR"
            ? "Verification failed, try again"
            : isDragging
            ? "Release to match"
            : "Drag slider to complete puzzle"}
        </Typography>

        {/* Draggable Slider Thumb Button */}
        <Box
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          sx={{
            position: "absolute",
            left: `${sliderX}px`,
            top: 0,
            width: `${thumbWidth}px`,
            height: "42px",
            borderRadius: "50%",
            bgcolor: getThumbBg(),
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: status === "SUCCESS" ? "default" : isDragging ? "grabbing" : "grab",
            zIndex: 3,
            boxShadow: "0 3px 10px rgba(0, 0, 0, 0.25)",
            transition: isDragging ? "none" : "left 0.25s ease-out, background-color 0.3s ease",
            "&:hover": {
              filter: status === "SUCCESS" ? "none" : "brightness(1.08)",
            },
          }}
        >
          {status === "SUCCESS" ? (
            <CheckIcon sx={{ fontSize: 22 }} />
          ) : status === "ERROR" ? (
            <CloseIcon sx={{ fontSize: 22 }} />
          ) : (
            <EastIcon sx={{ fontSize: 20 }} />
          )}
        </Box>
      </Box>

      {/* Error feedback if rejected */}
      {errorMessage && (
        <Typography
          variant="caption"
          sx={{
            display: "block",
            color: "#ef4444",
            textAlign: "center",
            mt: 0.75,
            fontWeight: 600,
          }}
        >
          {errorMessage}
        </Typography>
      )}
    </Box>
  );
};

PuzzleCaptcha.propTypes = {
  formRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.any }),
  ]),
  resetCaptcha: PropTypes.any,
  onSuccess: PropTypes.func,
  label: PropTypes.string,
};

export default PuzzleCaptcha;
