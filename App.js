import React, { useState } from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,} from 'react-native';
import { ButtonGroup } from '@rneui/themed';
 
const QUIZ_DATA = [
  {
    prompt: 'The sky is blue.',
    type: 'true-false',
    choices: ['True', 'False'],
    correct: 0,
  },
  {
    prompt: 'What is the capital city of France?',
    type: 'multiple-choice',
    choices: ['London', 'Berlin', 'Paris', 'Rome'],
    correct: 2,
  },
  {
    prompt: 'Which of these are primary colors? (Select all that apply)',
    type: 'multiple-answer',
    choices: ['Red', 'Green', 'Blue', 'Purple'],
    correct: [0, 2],
  },
];

function checkIfCorrect(correct, userSelected) {
  if (Array.isArray(correct)) {
    if (userSelected.length !== correct.length) return false;
    const sortedCorrect = [...correct].sort();
    const sortedSelected = [...userSelected].sort();
    return sortedCorrect.every((value, i) => value === sortedSelected[i]);
  }
  return userSelected.length === 1 && userSelected[0] === correct;
}
 

export function QuestionScreen({ data, index, answers, onNext }) {
  const currentQuestion = data[index];
  const isMultipleAnswer = currentQuestion.type === 'multiple-answer';
 
  // Track which choices the user has tapped
  const [selected, setSelected] = useState([]);
 
  function handleSelect(value) {
  if (isMultipleAnswer) {
    // In selectMultiple mode, ButtonGroup passes back the full array
    // of currently selected indexes, so we just use it directly
    setSelected(value);
  } else {
    // In single-select mode, ButtonGroup passes back a single index number
    setSelected([value]);
  }
}
 
  function handleNext() {
    // Add current selection to answers and tell the parent (App) to move on
    const updatedAnswers = [...answers, selected];
    onNext(updatedAnswers);
  }
 
  // Hint text above the choices
  let hintText = 'Pick one answer';
  if (currentQuestion.type === 'multiple-answer') hintText = 'Pick all correct answers';
  if (currentQuestion.type === 'true-false') hintText = 'True or False?';
 
  const isLastQuestion = index + 1 === data.length;
 
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
 
        <Text style={styles.counter}>
          Question {index + 1} of {data.length}
        </Text>
 
        <Text style={styles.hint}>{hintText}</Text>
 
        <Text style={styles.questionText}>{currentQuestion.prompt}</Text>
 
        <ButtonGroup
          testID="choices"
          buttons={currentQuestion.choices}
          selectedIndexes={selected}
          onPress={handleSelect}
          selectMultiple={isMultipleAnswer}
          vertical
          containerStyle={styles.buttonGroupContainer}
          buttonStyle={styles.buttonGroupButton}
          textStyle={styles.buttonGroupText}
          selectedButtonStyle={styles.selectedButton}
          selectedTextStyle={styles.selectedButtonText}
        />
 
      </ScrollView>
 
      <TouchableOpacity
        testID="next-question"
        style={[styles.nextButton, selected.length === 0 && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={selected.length === 0}
      >
        <Text style={styles.nextButtonText}>
          {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
        </Text>
      </TouchableOpacity>
 
    </SafeAreaView>
  );
}
 
export function SummaryScreen({ data, answers }) {
  // Count correct answers
  let score = 0;
  for (let i = 0; i < data.length; i++) {
    if (checkIfCorrect(data[i].correct, answers[i] || [])) {
      score = score + 1;
    }
  }
 
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
 
        <Text style={styles.summaryTitle}>Quiz Complete!</Text>
 
        {/* testID="total" is required for tests */}
        <Text testID="total" style={styles.scoreText}>
          Score: {score} / {data.length}
        </Text>
 
        {/* Review every question */}
        {data.map((question, qi) => {
          const userAnswer = answers[qi] || [];
          const gotItRight = checkIfCorrect(question.correct, userAnswer);
 
          // Build a Set of correct indexes for quick lookup
          const correctSet = new Set(
            Array.isArray(question.correct) ? question.correct : [question.correct]
          );
 
          return (
            <View
              key={qi}
              style={[styles.questionCard, gotItRight ? styles.cardGreen : styles.cardRed]}
            >
              {/* Q number and result */}
              <Text style={styles.cardHeader}>
                Q{qi + 1}:{' '}
                <Text style={gotItRight ? styles.correctLabel : styles.wrongLabel}>
                  {gotItRight ? 'Correct' : 'Incorrect'}
                </Text>
              </Text>
 
              <Text style={styles.cardPrompt}>{question.prompt}</Text>
 
              {/* Each choice, color coded */}
              {question.choices.map((choiceText, ci) => {
                const isCorrectChoice = correctSet.has(ci);
                const wasPickedByUser = userAnswer.includes(ci);
 
                let choiceStyle = styles.choiceNormal;
                if (isCorrectChoice && wasPickedByUser) {
                  choiceStyle = styles.choiceCorrectPicked;   // bold green
                } else if (isCorrectChoice) {
                  choiceStyle = styles.choiceCorrectNotPicked; // plain green
                } else if (wasPickedByUser) {
                  choiceStyle = styles.choiceWrongPicked;      // red strikethrough
                }
 
                return (
                  <Text key={ci} style={choiceStyle}>
                    {'• '}{choiceText}
                  </Text>
                );
              })}
            </View>
          );
        })}
 
      </ScrollView>
    </SafeAreaView>
  );
}
 
export default function App() {
  const [screen, setScreen] = useState('welcome');  // start on welcome screen
  const [index, setIndex] = useState(0);            // start on question 0
  const [answers, setAnswers] = useState([]);        // no answers yet
 
  // Called by QuestionScreen when user presses Next
  // "updatedAnswers" is the full answers list including the latest one
  function handleNext(updatedAnswers) {
    const nextIndex = index + 1;
 
    if (nextIndex >= QUIZ_DATA.length) {
      // All questions done — save answers and go to summary
      setAnswers(updatedAnswers);
      setScreen('summary');
    } else {
      // More questions — save answers and go to next question
      setAnswers(updatedAnswers);
      setIndex(nextIndex);
    }
  }
 
  // ── Decide which screen to render ─────────────────────────
  if (screen === 'welcome') {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.welcomeTitle}>Quiz App</Text>
        <Text style={styles.welcomeSubtitle}>{QUIZ_DATA.length} Questions</Text>
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => setScreen('question')}
        >
          <Text style={styles.startButtonText}>Start Quiz</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }
 
  if (screen === 'question') {
    return (
      <QuestionScreen
        data={QUIZ_DATA}
        index={index}
        answers={answers}
        onNext={handleNext}
      />
    );
  }
 
  if (screen === 'summary') {
    return (
      <SummaryScreen
        data={QUIZ_DATA}
        answers={answers}
      />
    );
  }
}
 
 
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
 
  // Welcome
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 80,
    marginBottom: 10,
    color: '#000',
  },
  welcomeSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#000',
    marginBottom: 60,
  },
  startButton: {
    backgroundColor: '#000',
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 40,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
 
  // Question
  counter: {
    fontSize: 14,
    color: '#000',
    marginBottom: 4,
  },
  hint: {
    fontSize: 13,
    color: '#000',
    marginBottom: 16,
  },
  questionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    lineHeight: 26,
    marginBottom: 24,
  },
  buttonGroupContainer: {
    borderColor: '#000',
    marginLeft: 0,
    marginRight: 0,
  },
  buttonGroupButton: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  buttonGroupText: {
    fontSize: 15,
    color: '#000',
    textAlign: 'left',
  },
  selectedButton: {
    backgroundColor: '#000',
  },
  selectedButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  nextButton: {
    backgroundColor: '#000',
    padding: 18,
    margin: 20,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: '#ccc',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
 
  // Summary
  summaryTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#000',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000',
    marginBottom: 28,
  },
  questionCard: {
    borderWidth: 1,
    borderColor: '#000',
    padding: 16,
    marginBottom: 16,
  },
  cardGreen: {
    backgroundColor: '#d4edda',
  },
  cardRed: {
    backgroundColor: '#f8d7da',
  },
  cardHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 6,
  },
  correctLabel: { color: 'green' },
  wrongLabel: { color: 'red' },
  cardPrompt: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 10,
  },
  choiceNormal: {
    fontSize: 14,
    color: '#000',
    marginBottom: 4,
  },
  choiceCorrectPicked: {
    fontSize: 14,
    color: 'green',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  choiceCorrectNotPicked: {
    fontSize: 14,
    color: 'green',
    marginBottom: 4,
  },
  choiceWrongPicked: {
    fontSize: 14,
    color: 'red',
    marginBottom: 4,
  },
});