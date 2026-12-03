"use client"

import { useEffect, useState } from "react"
import { Box } from "@mui/material"

const DEFAULT_FALLBACK_SRC = "/no-image.png"

const DynamicImage = ({ src, alt, sx = {}, fallbackSrc = DEFAULT_FALLBACK_SRC, onError, ...props }) => {
  const [imageSrc, setImageSrc] = useState(src || fallbackSrc)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setImageSrc(src || fallbackSrc)
    setHasError(false)
  }, [src, fallbackSrc])

  const handleError = (event) => {
    onError?.(event)

    if (!hasError && fallbackSrc && imageSrc !== fallbackSrc) {
      setHasError(true)
      setImageSrc(fallbackSrc)
    }
  }

  if (!imageSrc) return null

  return <Box component="img" src={imageSrc} alt={alt} onError={handleError} sx={sx} {...props} />
}

export default DynamicImage
