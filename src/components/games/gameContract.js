export const gameProps = ({ difficulty, challenge, themeData, onMathSubmit }) => ({
    difficulty,
    challenge,
    themeData,
    onSuccess: onMathSubmit,
    onFailure: () => onMathSubmit('WRONG'),
});
