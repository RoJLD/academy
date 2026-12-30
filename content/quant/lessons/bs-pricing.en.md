The Black-Scholes formula gives the price of a European option in one line of computation. It also measures what moves that price, which is the main reason a desk uses it every day.

A **European** option can only be exercised at expiry. The **call** gives the right to buy the stock at price K, the **put** the right to sell it at price K.

## The idea: the price of a hedge

You sell a call. If the stock rises, you lose on the option. To make up for it, you hold some stock, just enough for the two changes to cancel out. By adjusting that quantity all the time, you remove the risk.

A riskless position earns the risk-free rate r, no more and no less. So the option's price is **the cost of its hedge**.

**The consequence is surprising:** the return you expect from the stock is not in the formula. Two people who disagree about the stock's future agree on the call's price, as long as they agree on its volatility.

## The formula

**Call = S × N(d1) − K e^(−rT) × N(d2)**

- d1 = (ln(S/K) + (r + σ²/2) T) / (σ √T)
- d2 = d1 − σ √T
- N(x) is the probability that a standard normal draw falls below x.

Read it as an exchange. **K e^(−rT) × N(d2)** is what you expect to pay, brought back to today: N(d2) is the probability of exercising, in the world where everything earns the rate r. **S × N(d1)** is the value of what you expect to receive.

**Example.** S = K = 100, r = 3%, σ = 20%, T = 1 year.

1. d1 = (0 + 0.05) / 0.2 = 0.25 and d2 = 0.05.
2. N(d1) = 0.5987 and N(d2) = 0.5199.
3. K e^(−rT) = 97.04.
4. Call = 100 × 0.5987 − 97.04 × 0.5199 = **9.41**.

## Try it

::widget[BlackScholesScene]

Three things to watch:

1. **Bring expiry closer**, from 12 months to 1 month. The curve comes down towards the dashed line: the call goes from 9.41 to 2.43. What disappears is the **time value**.
2. **Raise the volatility.** The curve rises everywhere. The call and the put both gain.
3. **Move the stock.** Far below the strike, the curve is almost flat and the delta close to 0. Far above, it rises as fast as the stock and the delta gets close to 1.

## The sensitivities

Each one answers a question: how much does the price change if a single setting moves? The figures are those of the example.

- **Delta** (0.599): the stock gains 1, the call gains about 0.60. It is also how much stock to hold to hedge a call you sold.
- **Gamma** (0.019): the stock gains 1, the delta goes from 0.599 to 0.618. A high gamma forces you to adjust the hedge often. It is strongest near the strike, just before expiry.
- **Vega** (0.387): the volatility goes from 20% to 21%, the call gains about 0.39.
- **Theta** (−0.015): one day goes by, the call loses about 0.015.
- **Rho** (0.505): the rate goes from 3% to 4%, the call gains about 0.50.

**The link to remember:** whoever buys an option earns gamma and pays theta. Large moves help them, passing time costs them.

## Put-call parity

Buying a call and selling a put with the same K and the same expiry amounts to buying the stock at price K at expiry. Hence:

**Call − Put = S − K e^(−rT)**

**Example.** 100 − 97.04 = 2.96, so the put is worth 9.41 − 2.96 = **6.46** when every decimal is kept. This equality depends on no model: if the market strays from it, you earn a riskless profit by buying the side that is too cheap and selling the other.

## Write it

Complete the function. `N` is already there.

```python exercice
from math import erf, exp, log, sqrt


def N(x):
    """Probability that a normal draw falls below x."""
    return (1 + erf(x / sqrt(2))) / 2


def black_scholes(S, K, r, sigma, T):
    """Returns the call's price, the put's price, and the call's delta."""
    # 1. compute d1 and d2
    # 2. compute the call
    # 3. get the put from parity
    # 4. return call, put, delta


print(black_scholes(100, 100, 0.03, 0.20, 1))
```

```python tests
def _compute(*settings):
    result = black_scholes(*settings)
    assert result is not None, "Your function returns nothing: a return is missing."
    assert isinstance(result, tuple) and len(result) == 3, "Return three values: return call, put, delta."
    return result


def test_call():
    """The example's call is worth 9.41"""
    call, _, _ = _compute(100, 100, 0.03, 0.20, 1)
    assert abs(call - 9.4134) < 0.001, f"Expected 9.41, got {call:.2f}. Check sigma**2 / 2 in d1, then the discounting of K."


def test_put():
    """The put respects parity"""
    _, put, _ = _compute(100, 100, 0.03, 0.20, 1)
    assert abs(put - 6.4580) < 0.001, f"Expected 6.46, got {put:.2f}. Put = call - S + K * exp(-r * T)."


def test_delta():
    """The call's delta is N(d1)"""
    _, _, delta = _compute(100, 100, 0.03, 0.20, 1)
    assert abs(delta - 0.5987) < 0.0001, f"Expected 0.599, got {delta:.3f}. It is N(d1), not N(d2)."


def test_other_settings():
    """Everything holds with other settings"""
    call, put, delta = _compute(120, 90, 0.03, 0.25, 0.5)
    assert abs(call - 31.6626) < 0.001 and abs(put - 0.3227) < 0.001 and abs(delta - 0.9641) < 0.0001, \
        f"For S = 120, K = 90, six months: expected 31.66, 0.32 and 0.964, got {call:.2f}, {put:.2f} and {delta:.3f}. Did you keep T everywhere, with its square root?"
```

```python solution
from math import erf, exp, log, sqrt


def N(x):
    """Probability that a normal draw falls below x."""
    return (1 + erf(x / sqrt(2))) / 2


def black_scholes(S, K, r, sigma, T):
    """Returns the call's price, the put's price, and the call's delta."""
    d1 = (log(S / K) + (r + sigma**2 / 2) * T) / (sigma * sqrt(T))
    d2 = d1 - sigma * sqrt(T)
    call = S * N(d1) - K * exp(-r * T) * N(d2)
    put = call - S + K * exp(-r * T)
    return call, put, N(d1)


print(black_scholes(100, 100, 0.03, 0.20, 1))
```

## Where it goes wrong

- **Volatility is not constant.** The market gives a price, and you work out the volatility that reproduces it: the **implied volatility**. If the model were exact, it would be the same for every strike. It is not, and its curve is called the **smile**.
- **The stock can jump.** A hedge adjusted all the time assumes continuous moves.
- **Adjusting costs money.** Every trade has fees, which the formula ignores.
- **No dividend, no early exercise** in this version.

It is still used everywhere, as a common language. Options are often quoted in implied volatility rather than in price.

**In an interview**, explain the hedge first, then the formula. Expect two questions: why the expected return disappears, and what the smile says.

The original, shorter demo is here: [See the demo](https://robin-denis.com/demos/#bs).
