"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { Heading1 } from "@/components/ui/headings";
import { PageTransition } from "@/components/page-transition";
import { container, containerUndelayed, item } from "@/lib/global-anim-variants";
import { useEverythingState } from "@/store/store";
import Breadcrumb from "@/components/ui/breadcrumb";
import ReactMarkdown from "react-markdown";

type Props = {
  title: string;
  body: string;
};

export function EssayItem(props: Props) {
  const [showLoading, setShowLoading] = useState(false);
  const everythingState = useEverythingState();

  if (showLoading) return <PageTransition href={everythingState.transitionLink} />;

  return (
    <motion.div
      variants={everythingState.showInitAnim ? container : containerUndelayed}
      initial="hidden"
      animate={everythingState.doExitAnim ? "exit" : "show"}
      onAnimationComplete={(definition) => {
        if (definition === "exit") setShowLoading(true);
      }}
    >
      <div className="max-w-[1200px] mx-auto">
        <motion.div variants={item}>
          <Breadcrumb className="mb-4" />
          <Heading1 text={props.title} className="max-w-[90%]" />
        </motion.div>

        <motion.div variants={item} className="mt-5 whitespace-pre-wrap poem-container">
          <ReactMarkdown>{props.body}</ReactMarkdown>
        </motion.div>
      </div>
    </motion.div>
  );
}
