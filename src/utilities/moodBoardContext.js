import React, {createContext, useState, useContext} from 'react';

const MoodBoardContext = createContext();

export const useMoodBoardProvider = () => useContext(MoodBoardContext);

export const MoodBoardProvider = ({children}) => {
  const [moodBoardContext, setMoodBoardContext] = useState(null);

  const clearMoodBoardContext = () => {
    setMoodBoardContext(null);
  };
  return (
    <MoodBoardContext.Provider
      value={{
        moodBoardContext,
        setMoodBoardContext,
        clearMoodBoardContext,
      }}>
      {children}
    </MoodBoardContext.Provider>
  );
};
