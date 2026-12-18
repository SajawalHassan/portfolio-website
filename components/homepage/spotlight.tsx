"use client";

import { motion } from "framer-motion";
import { Heading2, Heading3, HeadingSubText } from "@/components/ui/headings";
import { RowItem } from "@/components/ui/row-item";
import { QuoteBox } from "@/components/ui/quote-box";
import { PoemBox } from "@/components/ui/poem-box";
import { ViewMoreBtn } from "@/components/ui/view-more-btn";
import CustomLink from "@/components/ui/custom-link";
import { container, containerUndelayed, item } from "@/lib/global-anim-variants";
import { useEverythingState } from "@/store/store";
import { useModal } from "@/store/modal-store";
import { cn, convertTextToUrl, getSubtext } from "@/lib/helper";
import type { projectType } from "@/lib/content-data";
import type { Essay, Poem } from "@/lib/portfolio-data";

type Props = {
  projects: projectType[];
  essays: Essay[];
  poems: Poem[];
  quotes: string[];
};

export default function HomeSpotlight({ projects, essays, poems, quotes }: Props) {
  const everythingState = useEverythingState();
  const openModal = useModal((s) => s.openModal);

  return (
    <motion.section
      id="spotlight"
      aria-labelledby="spotlight-heading"
      className="mt-18 sm:mt-23 xl:mt-28"
      variants={everythingState.showInitAnim ? container : containerUndelayed}
      initial="hidden"
      animate={everythingState.doExitAnim ? "exit" : "show"}
    >
      <motion.div variants={item} className="max-w-[900px]">
        <Heading2 id="spotlight-heading" text="Spotlight" />
        <HeadingSubText
          className="mt-1 max-w-[760px]"
          text="Cherry-picked persimons from the lively tree grown out of all the futile work I've done."
        />
      </motion.div>

      <div className="mt-6 xl:mt-8 xl:grid xl:grid-cols-2 xl:items-start xl:gap-x-10">
        {projects.length > 0 && (
          <motion.div variants={item} className="xl:min-w-0">
            <Heading3 text="Computer projects" className="leading-[128.7%]" />
            <HeadingSubText className="mt-0.5" text="Chosen artifacts, ready for use in a clanker utopia." />

            <div className="mt-5 w-full max-width-stuff">
              {projects.map((project, index) => (
                <button
                  key={`${project.title}-${index}`}
                  type="button"
                  className="block w-full text-left"
                  onClick={() => openModal("projects", { ...project })}
                >
                  <RowItem
                    text={project.title}
                    subtext={project.subText}
                    badgeText={project.badgeText}
                    badgeColor={project.badgeColor}
                    className={cn(index === 0 && "border-t-2")}
                  />
                </button>
              ))}
            </div>
            <ViewMoreBtn className="mt-4" href="/computers" />
          </motion.div>
        )}

        {essays.length > 0 && (
          <motion.div variants={item} className="mt-8 xl:mt-0 xl:min-w-0">
            <Heading3 text="Fleshed essays" className="leading-[128.7%]" />
            <HeadingSubText className="mt-0.5" text="Attempts at becoming my dream: A Writer." />

            <div className="mt-5 w-full max-width-stuff">
              {essays.map((essay, index) => (
                <CustomLink href={"/pretentious-gibberish/essays/" + convertTextToUrl(essay.title)} key={essay.title}>
                  <RowItem
                    text={essay.title}
                    subtext={getSubtext(essay.body, 100)}
                    badgeColor="green"
                    badgeText={essay.badgeText}
                    className={cn(index === 0 && "border-t-2")}
                  />
                </CustomLink>
              ))}
            </div>
            <ViewMoreBtn className="mt-4" href="/pretentious-gibberish/essays" />
          </motion.div>
        )}
      </div>

      <div className="mt-8 xl:mt-20 xl:grid xl:grid-cols-2 xl:items-start xl:gap-x-10">
        {quotes.length > 0 && (
          <motion.div variants={item} className="xl:min-w-0">
            <Heading3 text="Latest lines" className="leading-[128.7%]" />
            <HeadingSubText className="mt-0.5" text="A few short fragments from the notebook." />

            <div className="mt-5 flex flex-wrap gap-3">
              {quotes.map((quote, index) => (
                <QuoteBox text={quote} key={`${index}-${quote.slice(0, 24)}`} />
              ))}
            </div>
            <ViewMoreBtn className="mt-4" href="/pretentious-gibberish/quotes" />
          </motion.div>
        )}

        {poems.length > 0 && (
          <motion.div variants={item} className="mt-8 xl:mt-0 xl:min-w-0">
            <Heading3 text="Latest poems" className="leading-[128.7%]" />
            <HeadingSubText className="mt-0.5" text="Good, bad, horrid, and marvelous." />

            <div className="mt-5 flex flex-wrap gap-[22px]">
              {poems.map((poem) => (
                <PoemBox key={poem.title} title={poem.title} poemText={poem.body} />
              ))}
            </div>
            <ViewMoreBtn className="mt-4" href="/pretentious-gibberish/poems" />
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}
