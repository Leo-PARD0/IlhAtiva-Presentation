import * as React from "react";
import { IMAGES } from "@/utils/presentationData";

const Image = React.forwardRef(({ src, fittingType: _fittingType, ...props }, ref) => (
  <img ref={ref} src={src || IMAGES.fallback} {...props} />
));
Image.displayName = "Image"

export { Image }
