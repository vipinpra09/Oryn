import type {
  ExtractedConcept,
  GeneratedQuestion,
  LessonGenerationOutput,
  PrerequisiteEdgeOutput,
} from '@oryn/shared';

export const DEMO_GRADIENT_DESCENT_MATERIAL = `[DEMONSTRATION MATERIAL — UNDERSTANDING GRADIENT DESCENT]

1. Functions and Their Graphs
A mathematical function f(x) maps an input value x from a domain to a single output value f(x). In machine learning, a loss function L(w) maps model parameters w to a scalar error value. Visualizing f(x) on a coordinate plane helps us see peaks (maxima), valleys (minima), and how steep the curve is at any point.

2. Derivatives (Single-Variable Rate of Change)
The derivative f'(x) = df/dx measures the instantaneous rate of change—the slope of the tangent line—at a specific point x. If f'(x) > 0, increasing x increases f(x). If f'(x) < 0, increasing x decreases f(x). At a local minimum, the slope f'(x) equals zero.

3. Partial Derivatives
Real-world models depend on many parameters, such as L(w1, w2). A partial derivative (∂L/∂w1) measures how L changes when we vary only w1 while holding all other parameters constant.

4. Gradients
The gradient ∇L(w) is a vector containing all partial derivatives of L with respect to each parameter: [∂L/∂w1, ∂L/∂w2, ...]. Geometrically, the gradient vector points in the direction of steepest ascent. Therefore, the negative gradient (-∇L) points in the direction of steepest descent.

5. Gradient Descent Optimization
Gradient Descent is an iterative optimization algorithm that updates parameters step-by-step to minimize a loss function: w_new = w_old - α * ∇L(w_old), where α (the learning rate) controls step size. If α is too large, updates overshoot the minimum; if too small, convergence is slow.`;

export const DEMO_CONCEPTS: ExtractedConcept[] = [
  {
    title: 'Functions',
    description:
      'Mappings from input values to output values, forming the basis of loss curves in optimization.',
    learningObjective:
      'Interpret how input changes affect function outputs and identify minima on a graph.',
    difficulty: 'BEGINNER',
    sourceEvidence: 'Section 1: A mathematical function f(x) maps an input value x to an output f(x).',
  },
  {
    title: 'Derivatives',
    description:
      'The instantaneous rate of change (tangent slope) of a single-variable function at a point.',
    learningObjective:
      'Determine whether a function is increasing, decreasing, or flat using the sign of its derivative.',
    difficulty: 'INTERMEDIATE',
    sourceEvidence: "Section 2: The derivative f'(x) = df/dx measures the instantaneous rate of change.",
  },
  {
    title: 'Partial Derivatives',
    description:
      'The rate of change of a multivariable function with respect to one variable while holding others constant.',
    learningObjective:
      'Compute and interpret partial derivatives of multivariable loss functions.',
    difficulty: 'INTERMEDIATE',
    sourceEvidence: 'Section 3: A partial derivative (∂L/∂w1) measures how L changes when varying only w1.',
  },
  {
    title: 'Gradients',
    description:
      'A vector of all partial derivatives pointing in the direction of steepest ascent of a multivariable function.',
    learningObjective:
      'Construct a gradient vector and explain why -∇L points toward steepest descent.',
    difficulty: 'INTERMEDIATE',
    sourceEvidence: 'Section 4: The gradient ∇L(w) is a vector containing all partial derivatives of L.',
  },
  {
    title: 'Gradient Descent',
    description:
      'An iterative optimization algorithm that updates parameters opposite the gradient to minimize loss.',
    learningObjective:
      'Apply the update rule w_new = w_old - α * ∇L(w_old) and diagnose learning rate effects.',
    difficulty: 'ADVANCED',
    sourceEvidence: 'Section 5: Gradient Descent updates parameters step-by-step using w_new = w_old - α * ∇L.',
  },
];

export const DEMO_PREREQUISITES: PrerequisiteEdgeOutput[] = [
  {
    prerequisiteTitle: 'Functions',
    dependentTitle: 'Derivatives',
    relationshipReason:
      'Derivatives measure how a function output changes with respect to its input; you must first understand functions and graphs.',
    confidence: 0.96,
  },
  {
    prerequisiteTitle: 'Derivatives',
    dependentTitle: 'Partial Derivatives',
    relationshipReason:
      'Partial derivatives extend single-variable derivatives to functions with multiple inputs.',
    confidence: 0.95,
  },
  {
    prerequisiteTitle: 'Partial Derivatives',
    dependentTitle: 'Gradients',
    relationshipReason:
      'A gradient vector is assembled directly from the partial derivatives of each parameter.',
    confidence: 0.97,
  },
  {
    prerequisiteTitle: 'Gradients',
    dependentTitle: 'Gradient Descent',
    relationshipReason:
      'Gradient Descent relies on the negative gradient vector to know which direction reduces the loss function.',
    confidence: 0.98,
  },
];

export const DEMO_QUESTIONS: GeneratedQuestion[] = [
  {
    conceptTitle: 'Functions',
    questionText: 'In machine learning, what does a loss function L(w) map?',
    questionType: 'MULTIPLE_CHOICE',
    difficulty: 'BEGINNER',
    options: [
      'Model parameters w to a scalar error score',
      'Training labels directly to CPU threads',
      'Learning rate α to dataset size',
      'Activation functions to hidden layers',
    ],
    correctAnswer: 'Model parameters w to a scalar error score',
    explanation: 'A loss function takes model parameters and outputs a single scalar measuring prediction error.',
    learningObjective: 'Understand functions as input-to-output mappings.',
  },
  {
    conceptTitle: 'Functions',
    questionText: 'True or False: A function can map a single input x to two different output values.',
    questionType: 'TRUE_FALSE',
    difficulty: 'BEGINNER',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'By definition, a function maps each input in its domain to exactly one output.',
    learningObjective: 'Identify valid function behavior.',
  },
  {
    conceptTitle: 'Derivatives',
    questionText: 'If the derivative f\'(x) is positive at x = 3, what happens if you slightly increase x?',
    questionType: 'MULTIPLE_CHOICE',
    difficulty: 'INTERMEDIATE',
    options: [
      'f(x) increases',
      'f(x) decreases',
      'f(x) stays constant',
      'f(x) becomes zero',
    ],
    correctAnswer: 'f(x) increases',
    explanation: 'A positive derivative means the tangent slope is upward, so increasing x increases f(x).',
    learningObjective: 'Interpret the sign of a derivative.',
  },
  {
    conceptTitle: 'Derivatives',
    questionText: 'What is the derivative of f(x) = 3x² at x = 2?',
    questionType: 'SHORT_ANSWER',
    difficulty: 'INTERMEDIATE',
    correctAnswer: '12',
    explanation: 'Using the power rule, f\'(x) = 6x. At x = 2, f\'(2) = 12.',
    learningObjective: 'Compute basic polynomial derivatives.',
  },
  {
    conceptTitle: 'Partial Derivatives',
    questionText: 'When computing ∂L/∂w1 for L(w1, w2), how is w2 treated?',
    questionType: 'MULTIPLE_CHOICE',
    difficulty: 'INTERMEDIATE',
    options: [
      'Held constant',
      'Set equal to w1',
      'Differentiated with respect to time',
      'Removed from the domain',
    ],
    correctAnswer: 'Held constant',
    explanation: 'A partial derivative isolates the effect of one variable by holding all other variables fixed.',
    learningObjective: 'Understand partial differentiation.',
  },
  {
    conceptTitle: 'Gradients',
    questionText: 'Which direction does the gradient vector ∇L(w) point?',
    questionType: 'MULTIPLE_CHOICE',
    difficulty: 'INTERMEDIATE',
    options: [
      'Direction of steepest ascent',
      'Direction of steepest descent',
      'Parallel to the x-axis always',
      'Toward the origin (0, 0)',
    ],
    correctAnswer: 'Direction of steepest ascent',
    explanation: 'The gradient points in the direction of greatest increase; its negative points toward steepest descent.',
    learningObjective: 'Connect gradient direction to optimization.',
  },
  {
    conceptTitle: 'Gradient Descent',
    questionText: 'Why does the Gradient Descent update rule subtract α * ∇L(w) instead of adding it?',
    questionType: 'SHORT_ANSWER',
    difficulty: 'ADVANCED',
    correctAnswer: 'Because the gradient points toward steepest ascent, subtracting moves opposite the gradient toward steepest descent to minimize loss.',
    explanation: 'To minimize loss, we move in the direction of steepest descent (-∇L).',
    learningObjective: 'Explain the sign in the Gradient Descent update equation.',
  },
  {
    conceptTitle: 'Gradient Descent',
    questionText: 'What typically happens if the learning rate α is set too high?',
    questionType: 'MULTIPLE_CHOICE',
    difficulty: 'ADVANCED',
    options: [
      'Updates overshoot the minimum and may diverge',
      'Convergence becomes infinitely precise',
      'The gradient vector becomes zero immediately',
      'Partial derivatives turn into constants',
    ],
    correctAnswer: 'Updates overshoot the minimum and may diverge',
    explanation: 'A large learning rate takes overly large steps across the valley, causing oscillation or divergence.',
    learningObjective: 'Diagnose learning rate behavior in Gradient Descent.',
  },
];

export const DEMO_LESSONS: Record<string, LessonGenerationOutput> = {
  Functions: {
    learningObjective: 'Understand how functions map inputs to outputs and represent loss landscapes.',
    simpleExplanation:
      'Think of a function like a machine: you drop in a number x, and it produces exactly one result f(x). In AI, a loss function takes your model settings and outputs how many mistakes the model is making.',
    detailedExplanation:
      'A function f: X -> Y assigns each input x in its domain X to a unique output f(x) in Y. When we plot y = f(x), valleys represent low values (good model performance for a loss function) and peaks represent high values.',
    technicalExplanation:
      'Formally, L: R^n -> R maps a parameter vector w ∈ R^n to a scalar loss L(w) ∈ R. Optimization seeks w* = argmin_w L(w).',
    practicalExample:
      'Suppose L(w) = (w - 3)^2. When w = 5, L(5) = (5 - 3)^2 = 4. When w = 3, L(3) = 0 (the minimum).',
    stepByStepBreakdown: [
      'Identify the input variable(s) (e.g., parameter w).',
      'Substitute a value into the rule f(x).',
      'Plot (x, f(x)) to see where the curve rises, falls, or reaches a minimum.',
    ],
    commonMisconceptions: [
      {
        misconception: 'A function can output multiple values for the same input.',
        correction: 'Each input has at most one output; otherwise it is a relation, not a function.',
      },
    ],
    summary: 'Functions connect model parameters to measurable error, creating the landscape optimization algorithms navigate.',
    practiceQuestions: [
      {
        questionText: 'For L(w) = (w - 4)^2, what is the minimum possible value of L(w)?',
        questionType: 'MULTIPLE_CHOICE',
        options: ['0', '4', '16', '-4'],
        correctAnswer: '0',
        explanation: 'A squared real number is always >= 0, reaching 0 when w = 4.',
      },
      {
        questionText: 'True or False: Lower values on a loss function graph indicate better model fit.',
        questionType: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Loss measures error, so lower loss means smaller prediction error.',
      },
    ],
  },
  Derivatives: {
    learningObjective: 'Use derivatives to measure instantaneous slope and decide which way to move toward a minimum.',
    simpleExplanation:
      'A derivative tells you the steepness and direction of a hill right under your feet. If the slope is positive, walking forward goes uphill; if negative, walking forward goes downhill.',
    detailedExplanation:
      'The derivative f\'(x) is the limit of the average rate of change (f(x+h) - f(x))/h as h approaches 0. In optimization, knowing the sign and magnitude of f\'(x) tells us whether to increase or decrease x to go downhill.',
    technicalExplanation:
      'f\'(x) = lim_{h->0} [f(x+h) - f(x)] / h. For f(x) = ax^n, the power rule gives f\'(x) = n*a*x^{n-1}. Stationary points occur where f\'(x) = 0.',
    practicalExample:
      'For L(w) = w^2, L\'(w) = 2w. At w = 3, L\'(3) = 6 (positive slope), so to reduce L we must decrease w.',
    stepByStepBreakdown: [
      'Compute the derivative f\'(x) using differentiation rules.',
      'Evaluate f\'(x) at your current point.',
      'If f\'(x) > 0, move left (decrease x); if f\'(x) < 0, move right (increase x).',
    ],
    commonMisconceptions: [
      {
        misconception: 'A positive derivative means the function value f(x) is positive.',
        correction: 'A positive derivative only means f(x) is increasing; f(x) itself can still be negative.',
      },
    ],
    summary: 'Derivatives quantify slope, telling an optimizer both the direction and steepness of change.',
    practiceQuestions: [
      {
        questionText: 'For f(x) = x^2, what is f\'(-3)?',
        questionType: 'MULTIPLE_CHOICE',
        options: ['-6', '6', '9', '-3'],
        correctAnswer: '-6',
        explanation: 'f\'(x) = 2x, so f\'(-3) = -6.',
      },
      {
        questionText: 'If f\'(x) < 0, in which direction should x move to decrease f(x)?',
        questionType: 'MULTIPLE_CHOICE',
        options: ['Increase x', 'Decrease x', 'Keep x unchanged'],
        correctAnswer: 'Increase x',
        explanation: 'Negative slope means f(x) goes down as x increases.',
      },
    ],
  },
  'Partial Derivatives': {
    learningObjective: 'Compute partial derivatives by varying one parameter while holding others constant.',
    simpleExplanation:
      'When a recipe depends on both sugar and flour, a partial derivative checks what happens if you change only the sugar while keeping the flour amount fixed.',
    detailedExplanation:
      'For a multivariable function L(w1, w2), ∂L/∂w1 treats w2 as a constant number and differentiates with respect to w1. This isolates each parameter\'s individual contribution to the loss.',
    technicalExplanation:
      '∂L/∂w_i = lim_{h->0} [L(w_1,...,w_i+h,...,w_n) - L(w_1,...,w_i,...,w_n)] / h.',
    practicalExample:
      'Let L(w1, w2) = 3w1^2 + 2w1*w2 + w2^2. Treating w2 as constant, ∂L/∂w1 = 6w1 + 2w2.',
    stepByStepBreakdown: [
      'Choose the target variable (e.g., w1).',
      'Treat every other variable as a fixed constant.',
      'Apply standard single-variable derivative rules.',
    ],
    commonMisconceptions: [
      {
        misconception: 'The derivative of a constant term involving w2 is w2.',
        correction: 'When differentiating with respect to w1, a standalone w2^2 term is constant, so its partial derivative is 0.',
      },
    ],
    summary: 'Partial derivatives let us measure sensitivity along one axis at a time in multivariable systems.',
    practiceQuestions: [
      {
        questionText: 'For L(w1, w2) = w1^2 + 5*w2, what is ∂L/∂w1?',
        questionType: 'MULTIPLE_CHOICE',
        options: ['2*w1', '2*w1 + 5', '5', 'w1^2'],
        correctAnswer: '2*w1',
        explanation: '5*w2 is treated as a constant with respect to w1, so its derivative is 0.',
      },
      {
        questionText: 'True or False: A function of 3 variables has 3 first-order partial derivatives.',
        questionType: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'There is one first-order partial derivative for each input variable.',
      },
    ],
  },
  Gradients: {
    learningObjective: 'Combine partial derivatives into a gradient vector and interpret its direction.',
    simpleExplanation:
      'If partial derivatives tell you the slope North-South and East-West, the gradient combines them into a single compass arrow pointing straight uphill.',
    detailedExplanation:
      'The gradient ∇L(w) stacks all partial derivatives into a vector. Its direction is the steepest uphill direction on the surface, and its magnitude tells you how steep the hill is.',
    technicalExplanation:
      '∇L(w) = [∂L/∂w_1, ∂L/∂w_2, ..., ∂L/∂w_n]^T ∈ R^n. By the directional derivative D_u L = ∇L · u, maximum increase occurs when u aligns with ∇L.',
    practicalExample:
      'For L(w1, w2) = w1^2 + w2^2 at (1, 2), ∂L/∂w1 = 2 and ∂L/∂w2 = 4, so ∇L(1, 2) = [2, 4]. Steepest descent is [-2, -4].',
    stepByStepBreakdown: [
      'Compute each partial derivative ∂L/∂w_i.',
      'Arrange them into a vector ∇L.',
      'Negate the vector (-∇L) to point toward steepest descent.',
    ],
    commonMisconceptions: [
      {
        misconception: 'The gradient points toward the minimum.',
        correction: 'The gradient points toward steepest ASCENT (uphill); the NEGATIVE gradient points downhill.',
      },
    ],
    summary: 'Gradients unify partial derivatives into a single vector guiding multivariable optimization.',
    practiceQuestions: [
      {
        questionText: 'If ∇L(w) = [3, -4], which vector points in the direction of steepest descent?',
        questionType: 'MULTIPLE_CHOICE',
        options: ['[-3, 4]', '[3, -4]', '[4, 3]', '[0, 0]'],
        correctAnswer: '[-3, 4]',
        explanation: 'Steepest descent is in the direction of -∇L(w) = [-3, 4].',
      },
      {
        questionText: 'True or False: At a smooth local minimum, the gradient vector is the zero vector.',
        questionType: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'All partial derivatives vanish at an unconstrained smooth minimum.',
      },
    ],
  },
  'Gradient Descent': {
    learningObjective: 'Execute Gradient Descent parameter updates and choose appropriate learning rates.',
    simpleExplanation:
      'Imagine walking down a foggy mountain: at each step you feel the slope under your feet (-∇L) and take a small step (α) downhill until the ground flattens out.',
    detailedExplanation:
      'Gradient Descent iteratively updates parameters using w_new = w_old - α * ∇L(w_old). The learning rate α scales how far we step. Too large causes overshooting; too small makes training very slow.',
    technicalExplanation:
      'w_{t+1} = w_t - α ∇L(w_t), where α > 0 is the step size (learning rate). For convex L-smooth functions, α <= 1/L guarantees monotonic decrease.',
    practicalExample:
      'Minimize L(w) = w^2 starting at w = 4 with α = 0.1. ∇L(4) = 8. w_1 = 4 - 0.1*(8) = 3.2. Repeating moves w toward 0.',
    stepByStepBreakdown: [
      'Initialize parameters w_0 and choose learning rate α.',
      'Compute the gradient ∇L(w_t) at the current position.',
      'Update w_{t+1} = w_t - α * ∇L(w_t) until convergence.',
    ],
    commonMisconceptions: [
      {
        misconception: 'A larger learning rate always reaches the minimum faster.',
        correction: 'If α is too large, steps jump past the minimum and can diverge.',
      },
    ],
    summary: 'Gradient Descent turns gradient geometry into an iterative algorithm for minimizing loss.',
    practiceQuestions: [
      {
        questionText: 'Given w = 5, ∇L(w) = 10, and α = 0.2, what is w_new?',
        questionType: 'MULTIPLE_CHOICE',
        options: ['3', '7', '4', '2'],
        correctAnswer: '3',
        explanation: 'w_new = 5 - 0.2 * 10 = 5 - 2 = 3.',
      },
      {
        questionText: 'True or False: Gradient Descent guarantees finding the global minimum on every non-convex function.',
        questionType: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'On non-convex surfaces, Gradient Descent may converge to a local minimum or saddle point.',
      },
    ],
  },
};
