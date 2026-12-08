import { motion } from "framer-motion";

export default function MemeOverlay({ image }) {
  return (
    <motion.div
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <img
        src={image}
        alt="Meme sobre as quadras de Ilhabela"
        className="max-h-full max-w-full object-contain shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
      />
    </motion.div>
  );
}
