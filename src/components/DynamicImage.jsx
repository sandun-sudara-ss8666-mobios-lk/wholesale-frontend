"use client"

import { useEffect, useState } from "react"
import { Box } from "@mui/material"
import { DEFAULT_LOGO_IMAGE, toImageSrc } from "../utils/mediaUtils.js"

const DynamicImage = ({ src, alt, sx = {}, fallbackSrc = DEFAULT_LOGO_IMAGE, onError, ...props }) => {
  const normalizedSrc = toImageSrc(src)
  const normalizedFallback = toImageSrc(fallbackSrc, DEFAULT_LOGO_IMAGE)
  const [imageSrc, setImageSrc] = useState(normalizedSrc || normalizedFallback)
  const [fallbackFailed, setFallbackFailed] = useState(false)

  useEffect(() => {
    setImageSrc(normalizedSrc || normalizedFallback)
    setFallbackFailed(false)
  }, [normalizedSrc, normalizedFallback])

  const handleError = (event) => {
    onError?.(event)

    if (normalizedFallback && imageSrc !== normalizedFallback) {
      setImageSrc(normalizedFallback)
      return
    }
    setFallbackFailed(true)
  }

  if (!imageSrc || fallbackFailed) return null

  return <Box component="img" src={imageSrc} alt={alt} onError={handleError} sx={sx} {...props} />
}

export default DynamicImage
