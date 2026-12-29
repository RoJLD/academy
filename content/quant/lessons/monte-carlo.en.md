To price an option, you can simulate a large number of possible futures, look at what the option pays in each one, then take the average. That is the Monte-Carlo method.

Take a **European call**: the right to buy a stock at price K on a date T. If buying elsewhere is better, you do nothing. Its payoff is therefore **max(S − K, 0)**, where S is the stock's price on date T.

## The method in four steps

::widget[MonteCarloSteps]

The average gives the expected payoff, on date T. Since that money only arrives later, you bring it back to today by multiplying by e^(−rT), where r is the risk-free rate. This is **discounting**.

## Simulating the stock price

In the Black-Scholes model, the stock follows a geometric Brownian motion. Its price on date T comes in one go:

**S = S₀ × exp((r − σ²/2) T + σ √T Z)**

- S₀ is today's price, σ the volatility, Z a standard normal draw.
- The **−σ²/2** term often surprises. The exponential amplifies rises more than falls, so the average would climb too fast. This term makes up for it: the mean price is indeed S₀ e^(rT).
- You use the rate r, not the return you hope for on the stock. An option's price is the price of its hedge, which does not depend on your view.

**The classic slip.** With S₀ = K = 100, r = 3%, σ = 20% and T = 1 year, the call is worth 9.41. Without the −σ²/2 term, you get about 10.67.

## Try it

Move one setting at a time. The draws stay the same until you ask for new ones: what you see change comes from the setting.

::widget[MonteCarloScene]

Three things to watch:

1. **Raise the volatility.** The fan opens and the price goes up. Big rises pay more, while big falls cost nothing more: the payoff stops at zero.
2. **Multiply the paths by 100.** The margin is divided by 10, not by 100.
3. **Draw again with 100 paths**, then with 100,000. The price jumps in the first case and barely moves in the second.

## How far can you trust the result?

A simulated price means nothing without its margin of error. The standard error is s/√N, where s is the standard deviation of the discounted payoffs. The 95% interval is the price ± 1.96 × s/√N.

**Example.** With the starting settings, s is about 14.1. The margin is ± 0.87 for 1,000 paths, ± 0.28 for 10,000 and ± 0.09 for 100,000.

To gain precision without simulating more, reduce the variance. The simplest way: for each draw Z, also use −Z. These **antithetic variates** cut the variance by about 45% here, for the same number of simulated prices.

## Write it

Complete the function. `random.gauss(0, 1)` gives a normal draw.

```python exercice
import math
import random


def call_price(S0, K, r, sigma, T, n):
    """Price of a European call, by simulating n final prices."""
    total = 0
    for _ in range(n):
        z = random.gauss(0, 1)
        # 1. compute the final price S from z
        # 2. add the call's payoff to total
    # 3. return the average payoff, discounted


print(call_price(100, 100, 0.03, 0.20, 1, 10_000))
```

```python tests
def _price(*settings):
    random.seed(7)
    price = call_price(*settings)
    assert price is not None, "Your function returns nothing: a return is missing."
    return price


def test_no_randomness():
    """With no volatility, the price is exact"""
    price = _price(100, 90, 0.03, 0.0, 1, 10)
    assert abs(price - 12.6599) < 0.001, f"Expected 12.66, got {price:.2f}. Check the rate r in S, then the discounting."


def test_formula():
    """The simulation matches Black-Scholes"""
    price = _price(100, 100, 0.03, 0.20, 1, 100_000)
    assert abs(price - 9.4134) < 0.2, f"Expected about 9.41, got {price:.2f}. Did you include the -sigma**2 / 2 term, and the square root of T?"


def test_maturity():
    """Maturity matters too"""
    price = _price(100, 100, 0.03, 0.20, 0.25, 100_000)
    assert abs(price - 4.3614) < 0.1, f"For three months, expected about 4.36, got {price:.2f}. Where does T come in?"


def test_never_negative():
    """A call whose strike is out of reach is worth nothing"""
    price = _price(100, 1000, 0.03, 0.20, 1, 1_000)
    assert abs(price) < 0.001, f"Expected 0, got {price:.2f}. The payoff never goes below zero."
```

```python solution
import math
import random


def call_price(S0, K, r, sigma, T, n):
    """Price of a European call, by simulating n final prices."""
    total = 0
    for _ in range(n):
        z = random.gauss(0, 1)
        S = S0 * math.exp((r - sigma**2 / 2) * T + sigma * math.sqrt(T) * z)
        total += max(S - K, 0)
    return math.exp(-r * T) * total / n


print(call_price(100, 100, 0.03, 0.20, 1, 10_000))
```

## When to use it

For a European call, the Black-Scholes formula is exact and immediate: here the simulation checks that you understood. It becomes useful when there is no formula, for example when the payoff depends on the whole path of the price (Asian option, barrier option) or on several stocks at once.

**In an interview**, state the four steps, give the 1/√N margin, then offer a variance reduction.

A shorter version of the demo is on [the demos page](https://robin-denis.com/demos/#mc).
