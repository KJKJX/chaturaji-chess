import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { currentQuotes, outstandingGames } from "../data/weeklyData";
import ContentPiece from "./ContentPiece";
import { subscribeToPublishedContent } from "../services/contentService";

function WeeklyContent() {
  const [firebaseContent, setFirebaseContent] = useState([]);
  const [contentError, setContentError] = useState("");

  useEffect(() => {
    return subscribeToPublishedContent(
      (content) => {
        setFirebaseContent(content);
        setContentError("");
      },
      (error) => setContentError(error.message),
    );
  }, []);

  const games = [
    ...firebaseContent.filter((content) => content.type === "game"),
    ...outstandingGames,
  ]
    .sort((left, right) => new Date(right.date) - new Date(left.date))
    .slice(0, 2);
  const quotes = [
    ...firebaseContent.filter((content) => content.type === "quote"),
    ...currentQuotes,
  ]
    .sort((left, right) => new Date(right.date) - new Date(left.date))
    .slice(0, 2);

  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          delay: 1,
          duration: 0.75,
        },
      }}
      exit={{
        opacity: 0,
      }}
      className="h-full w-full flex flex-col overflow-scroll"
    >
      <motion.i
        initial={{ opacity: 0, filter: "blur(5px)" }}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.5, delay: 1 }}
        className="text-white/80 text-[2vw] font-bold text-center"
      >
        Chaturaji Content
      </motion.i>
      {contentError && (
        <p role="alert" className="text-center text-[0.9vw] text-red-200">
          Could not load published Firebase content: {contentError}
        </p>
      )}
      <motion.div
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
          y: 0,
          transition: {
            delay: 2,
            duration: 0.75,
          },
        }}
        exit={{
          opacity: 0,
        }}
        className="h-full w-full flex flex-row overflow-scroll justify-evenly space-x-[1vw] space-y-[3vw] mt-[1vw] flex-wrap"
      >
        {games.map((game) => (
          <ContentPiece
            key={game.id || game.link}
            object={game}
            type="game"
          />
        ))}

        {quotes.map((quote) => (
          <ContentPiece
            key={quote.id || `${quote.from}-${quote.quote}`}
            object={quote}
            type="quote"
          />
        ))}

        {/* <ContentPiece object={currentQuote} type={"quote"} /> */}
      </motion.div>
    </motion.div>
  );
}

export default WeeklyContent;
