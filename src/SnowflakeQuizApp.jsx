// SnowflakeQuizApp.jsx
import React, { useState, useEffect } from 'react';

// Replace this with your Google Drive JSON file ID
const FILE_ID = '1GkCr8Xjf45VsUSUTxXrBi1v0M8NW0FD5';
const API_URL = `https://jayant-files.s3.ap-south-1.amazonaws.com/snowflake_questions.json`;

const getRandomQuestions = (data, count = 10) => {
  const shuffled = [...data].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const SnowflakeQuizApp = () => {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(API_URL)
      .then(async (res) => {
        const text = await res.text();
        try {
          const data = JSON.parse(text);
          setQuestions(getRandomQuestions(data));
        } catch (jsonErr) {
          console.error('Invalid JSON:', jsonErr);
          setError('Failed to parse quiz data. Please check your JSON file format.');
        } finally {
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Fetch error:', err);
        setError('Failed to load questions.');
        setLoading(false);
      });
  }, []);

  const handleAnswer = (index) => {
    if (selected === null) {
      setSelected(index);
      if (index === questions[current].answer) {
        setScore(score + 1);
      }
    }
  };

  const nextQuestion = () => {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      setCompleted(true);
    }
  };

  if (loading) return <p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading quiz...</p>;
  if (error) return <p style={{ textAlign: 'center', marginTop: '2rem', color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: '700px', margin: 'auto', padding: '1rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>❄️ Snowflake Core Quiz</h1>
      {completed ? (
        <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>Quiz Completed!</h2>
          <p style={{ fontSize: '1.2rem', marginTop: '1rem' }}>Your Score: {score} / {questions.length}</p>
          <button
            style={{ marginTop: '1.5rem', padding: '0.5rem 1rem' }}
            onClick={() => {
              setQuestions(getRandomQuestions(questions));
              setCurrent(0);
              setSelected(null);
              setScore(0);
              setCompleted(false);
            }}
          >Try Again</button>
        </div>
      ) : (
        <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '2rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem' }}>
            Q{current + 1}: {questions[current]?.question}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {questions[current]?.options.map((opt, idx) => {
              const baseStyle = {
                padding: '0.5rem 1rem',
                cursor: selected === null ? 'pointer' : 'default',
                borderRadius: '6px',
                border: '1px solid #ccc',
                backgroundColor: selected === null
                  ? '#f0f0f0'
                  : idx === questions[current].answer
                  ? '#c8e6c9'
                  : selected === idx
                  ? '#ffcdd2'
                  : '#f0f0f0',
              };
              return (
                <button
                  key={idx}
                  style={baseStyle}
                  onClick={() => handleAnswer(idx)}
                  disabled={selected !== null}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {selected !== null && (
            <button
              style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
              onClick={nextQuestion}
            >
              {current + 1 === questions.length ? 'Finish' : 'Next'}
            </button>
          )}
          <div style={{ height: '10px', background: '#eee', borderRadius: '5px', marginTop: '1.5rem' }}>
            <div
              style={{
                width: `${((current + (selected !== null ? 1 : 0)) / questions.length) * 100}%`,
                height: '100%',
                background: '#007bff',
                borderRadius: '5px'
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SnowflakeQuizApp;
