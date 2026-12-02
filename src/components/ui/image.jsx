import * as React from "react";

const FALLBACK_IMAGE = `${import.meta.env.BASE_URL}images/image-fallback.svg`;

const Image = React.forwardRef(({ src, fittingType: _fittingType, ...props }, ref) => (
  <img ref={ref} src={src || FALLBACK_IMAGE} {...props} />
));
Image.displayName = "Image"

export { Image }
