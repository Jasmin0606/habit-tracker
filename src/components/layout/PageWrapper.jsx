import React from "react";
import { motion } from "framer-motion";
import { pageTransition } from "../../utils/motionVariants";

const PageWrapper = ({ children, className = "" }) => {
  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`min-h-screen p-4 ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default PageWrapper;
