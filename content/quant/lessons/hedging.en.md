You sell a call and collect its premium. You do not want to bet on the stock: you want to keep the premium minus what the option costs to hedge. **Dynamic hedging** means holding some stock and changing the quantity as time goes by.

The Black-Scholes lesson assumes you adjust all the time and for free. Here, we look at what happens when you adjust once a day, or once a week, and every order costs money.

## The recipe

1. **At the start**, sell the call and buy delta shares.
2. **At each adjustment**, compute the delta again with the new price and the time left, then buy or sell the difference.
3. **At expiry**, pay the call's payoff if there is one, and add everything up.

**Example.** A three-month call on a stock at 100, strike 100, volatility 20%, zero rate. It is worth 3.99 and its delta is 0.52. You sell it for 3.99 and buy 0.52 shares.

## Why an error remains

Between two adjustments, you hold a fixed quantity while the delta moves. Look at what happens the next day, to you who sold the call:

- The stock does not move: the option has lost a day, you gain 0.03. That is theta.
- The stock gains 2: your shares gain 1.04 but the call gains 1.09. You lose 0.05.
- The stock loses 2: you lose 0.05 as well.
- The stock moves by 4, one way or the other: you lose almost 0.30.

The seller gains a little on quiet days and loses on rough ones, **whatever the direction**. That is gamma. At 20% volatility, an ordinary day moves the stock by about 1.26%: this is roughly where the two effects cancel out.

## Try it

The demo replays this sale in 2,000 scenarios and counts the results.

::widget[HedgingScene]

Four things to watch:

1. **Go from "every week" to "every day".** The average stays close to zero, but the error is halved: about 0.92, then 0.44.
2. **Choose "never".** You keep the first purchase and leave it alone. The error climbs to 3, with very large losses on the left.
3. **Set the fees to 0.20%.** Every day, you pay about 0.61 in all; every week, 0.33. The most accurate hedge is also the most expensive.
4. **Set the fees back to zero and raise the realised volatility to 30%.** The average turns negative, at about −2, even when you adjust every day.

## The square-root rule

Adjusting five times more often divides the error by √5, about 2.2. But the amounts traded to adjust are multiplied by √5. So there is no perfect pace: you look for the one where a little more accuracy costs more than it brings.

Many desks do not follow a calendar. They adjust **when the delta has strayed too far** from its target, by 0.05 for example. On quiet days, they do nothing.

## What you really sell

The fourth observation matters most. Once the delta is hedged, the stock's direction no longer counts. What remains is a bet on **volatility**:

- The stock moves less than the volatility you sold at: you gain.
- It moves more: you lose.

Selling a hedged option is selling volatility. Hedging does not remove that risk.

## Write it

`call` gives you the price and the delta. Complete the loop: it receives the list of stock prices, from the start to expiry, and returns the seller's result.

```python exercice
from math import erf, log, sqrt


def N(x):
    return (1 + erf(x / sqrt(2))) / 2


def call(S, K, sigma, T):
    """Price and delta of a call, at a zero rate."""
    root = sigma * sqrt(T)
    d1 = log(S / K) / root + root / 2
    return S * N(d1) - K * N(d1 - root), N(d1)


def hedge(prices, K, sigma, T, fee=0):
    """Result of a call's seller, adjusted at each price in the list."""
    steps = len(prices) - 1
    premium, delta = call(prices[0], K, sigma, T)
    result = premium - fee * delta * prices[0]
    for i in range(1, steps + 1):
        # 1. add what your shares gained or lost since the previous price
        if i < steps:
            left = T * (1 - i / steps)
            # 2. compute the new delta with prices[i] and left
            # 3. take off the fees on the amount traded, then keep this delta
    # 4. return the result, minus the call's payoff at expiry


print(hedge([100, 104, 108, 112], 100, 0.20, 0.25))
```

```python tests
def _compute(*settings):
    result = hedge(*settings)
    assert result is not None, "Your function returns nothing: a return is missing."
    return result


def test_flat_price():
    """The stock does not move: you keep the whole premium"""
    r = _compute([100, 100, 100, 100], 100, 0.20, 0.25)
    assert abs(r - 3.9878) < 0.001, f"Expected 3.99, got {r:.2f}. With no move, the shares earn nothing and the call ends at zero."


def test_rise():
    """A steady rise is almost hedged"""
    r = _compute([100, 104, 108, 112], 100, 0.20, 0.25)
    assert abs(r - 0.5166) < 0.001, f"Expected 0.52, got {r:.2f}. A step's gain uses the old delta, and the call pays 112 - 100 at the end."


def test_zigzag():
    """A rough stock makes the seller lose"""
    r = _compute([100, 106, 98, 105], 100, 0.20, 0.25)
    assert abs(r + 1.4717) < 0.001, f"Expected -1.47, got {r:.2f}. The new delta uses prices[i] and the time left."


def test_fees():
    """Each adjustment pays its fees"""
    r = _compute([100, 106, 98, 105], 100, 0.20, 0.25, 0.001)
    assert abs(r + 1.5900) < 0.001, f"Expected -1.59, got {r:.2f}. Fees apply to abs(new - delta) * prices[i], on the way up and on the way down."
```

```python solution
from math import erf, log, sqrt


def N(x):
    return (1 + erf(x / sqrt(2))) / 2


def call(S, K, sigma, T):
    """Price and delta of a call, at a zero rate."""
    root = sigma * sqrt(T)
    d1 = log(S / K) / root + root / 2
    return S * N(d1) - K * N(d1 - root), N(d1)


def hedge(prices, K, sigma, T, fee=0):
    """Result of a call's seller, adjusted at each price in the list."""
    steps = len(prices) - 1
    premium, delta = call(prices[0], K, sigma, T)
    result = premium - fee * delta * prices[0]
    for i in range(1, steps + 1):
        result += delta * (prices[i] - prices[i - 1])
        if i < steps:
            left = T * (1 - i / steps)
            _, new = call(prices[i], K, sigma, left)
            result -= fee * abs(new - delta) * prices[i]
            delta = new
    return result - max(prices[-1] - K, 0)


print(hedge([100, 104, 108, 112], 100, 0.20, 0.25))
```

## Where it breaks

- **Jumps.** An announcement takes the stock from 100 to 85 in one go. No adjustment was possible in between.
- **Volatility changes.** The delta depends on the one you put in, and the market changes it without warning.
- **Liquidity vanishes** just when everyone adjusts in the same direction.

**In an interview**, do not stop at "you buy delta shares". Say what remains: an error that follows the square root of the pace, fees that rise with it, and a bet on volatility.

To go further, the article drawn from my final-year project: [Read the article](https://robin-denis.com/articles/couverture-dynamique.en.html).
