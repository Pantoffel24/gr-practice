/* Problem data for the Computational Physics section.
   Each problem has:
     starter   code shown in the editor
     tests     Python checks run by "Run checks" (they use check_close, check_true, check_raises)
     solution  reference solution, revealed at the end of the help ladder
     output    what the reference solution prints (shown with the final answer)
   Strings use String.raw so backslashes and LaTeX can be written as-is.
   Avoid backticks and the two-character sequence dollar-brace inside strings.
   Every reference solution was run against its tests before being added. */

window.COMP_SECTIONS = [
  { id: "intro", name: "Computational foundations" },
  { id: "nm", name: "Numerical methods" },
  { id: "orb", name: "Orbits and GR numerics" },
  { id: "cos", name: "Cosmology numerics" },
  { id: "mc", name: "Monte Carlo and statistics" },
];

window.COMP_PROBLEMS = [

/* ------------------------------------------------------------------ */
{
  id: "intro-euler-fall",
  section: "intro",
  level: 1,
  kind: "guided",
  title: "A falling body with drag: the Euler method",
  conventions: String.raw`SI units. Take $g = 9.81\ {\rm m\,s^{-2}}$ and a drag rate $k = 0.5\ {\rm s^{-1}}$. The body starts at rest.`,
  refs: ["Newman Ch. 8"],
  statement: String.raw`<p>A body falls with drag proportional to its speed, so its velocity obeys
$$\frac{dv}{dt} = g - k\,v, \qquad v(0) = 0.$$
This has the exact solution $v(t) = \dfrac{g}{k}\left(1 - e^{-kt}\right)$, which tends to the terminal speed $g/k$.</p>
<p>The Euler method advances the solution in small time steps $\Delta t$ using $v_{n+1} = v_n + \Delta t\,(g - k\,v_n)$.</p>
<ol type="a">
<li>Complete <code>euler_fall(g, k, dt, t_end)</code>, which returns the velocity at time <code>t_end</code>.</li>
<li>The starter prints the error at $t = 10\ {\rm s}$ for three step sizes. By what factor does the error change when $\Delta t$ is halved? What does that tell you about the order of the method?</li>
</ol>`,
  starter: String.raw`import numpy as np


def euler_fall(g, k, dt, t_end):
    """Velocity at t_end for dv/dt = g - k v with v(0) = 0, using Euler steps of size dt."""
    n_steps = int(round(t_end / dt))
    v = 0.0
    # TODO: repeat n_steps times: v = v + dt * (g - k * v)
    raise NotImplementedError


g, k = 9.81, 0.5
exact = (g / k) * (1 - np.exp(-k * 10.0))
previous = None
for dt in (0.4, 0.2, 0.1):
    error = abs(euler_fall(g, k, dt, 10.0) - exact)
    ratio = "" if previous is None else f"   ratio to previous = {previous / error:.2f}"
    print(f"dt = {dt:4.2f}   error = {error:.5f}{ratio}")
    previous = error
`,
  tests: String.raw`import numpy as np

_g, _k = 9.81, 0.5
_exact = lambda t: (_g / _k) * (1 - np.exp(-_k * t))

check_close("one step from rest", lambda: euler_fall(_g, _k, 0.1, 0.1), 0.981, rtol=1e-9)
check_close("small step matches the exact solution at t = 10", lambda: euler_fall(_g, _k, 1e-3, 10.0), _exact(10.0), rtol=2e-3)


def _order():
    e1 = abs(euler_fall(_g, _k, 0.1, 10.0) - _exact(10.0))
    e2 = abs(euler_fall(_g, _k, 0.05, 10.0) - _exact(10.0))
    return 1.7 < e1 / e2 < 2.3, f"error ratio when dt is halved: {e1 / e2:.2f} (expect about 2)"


check_true("error halves when dt is halved", _order)
check_close("approaches terminal speed g/k", lambda: euler_fall(_g, _k, 0.01, 60.0), _g / _k, rtol=1e-4)
`,
  hints: [
      String.raw`<p>Write an ordinary <code>for</code> loop that runs <code>n_steps</code> times. Inside it, update <code>v</code> once using the current value of <code>v</code> on the right-hand side.</p>`,
      String.raw`<p>Return <code>v</code> after the loop. A common slip is to compute the new velocity from the old one but forget to store it back into <code>v</code>.</p>`,
    ],
  approach: String.raw`<p>Start at $v = 0$ and apply the Euler update once per step for $t_{\rm end}/\Delta t$ steps. Then compare with the exact formula at the same time.</p>`,
  steps: [
      { title: "The loop", body: String.raw`<pre><code>for _ in range(n_steps):
    v = v + dt * (g - k * v)
return v</code></pre>` },
      { title: "Reading the table", body: String.raw`<p>The Euler update is the first two terms of a Taylor series, so each step has an error of order $\Delta t^2$. Over $t_{\rm end}/\Delta t$ steps these add up to an error of order $\Delta t$. Halving $\Delta t$ should therefore halve the error, giving a ratio close to $2$. This is what "first order" means.</p>` },
    ],
  solution: String.raw`import numpy as np


def euler_fall(g, k, dt, t_end):
    """Velocity at t_end for dv/dt = g - k v with v(0) = 0, using Euler steps of size dt."""
    n_steps = int(round(t_end / dt))
    v = 0.0
    for _ in range(n_steps):
        v = v + dt * (g - k * v)
    return v


g, k = 9.81, 0.5
exact = (g / k) * (1 - np.exp(-k * 10.0))
previous = None
for dt in (0.4, 0.2, 0.1):
    error = abs(euler_fall(g, k, dt, 10.0) - exact)
    ratio = "" if previous is None else f"   ratio to previous = {previous / error:.2f}"
    print(f"dt = {dt:4.2f}   error = {error:.5f}{ratio}")
    previous = error
`,
  output: String.raw`dt = 0.40   error = 0.05808
dt = 0.20   error = 0.03108   ratio to previous = 1.87
dt = 0.10   error = 0.01604   ratio to previous = 1.94`,
  answer: String.raw`<p>The error roughly halves each time $\Delta t$ is halved (ratios close to $2$), so the Euler method is first order. To get ten times more accuracy you need about ten times as many steps, which is why higher-order methods such as RK4 are worth learning.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "intro-trapezium",
  section: "intro",
  level: 1,
  kind: "guided",
  title: "Integrating with the trapezium rule",
  conventions: String.raw`Plain Python and NumPy. Use a loop here: the aim is to see exactly what the rule does.`,
  refs: ["Newman Ch. 5"],
  statement: String.raw`<p>The trapezium rule approximates $\int_a^b f(x)\,dx$ by splitting $[a, b]$ into $n$ equal strips of width $h = (b - a)/n$ and treating the curve as a straight line across each strip:
$$\int_a^b f(x)\,dx \approx h\left[\tfrac{1}{2} f(a) + \tfrac{1}{2} f(b) + \sum_{k=1}^{n-1} f(a + kh)\right].$$</p>
<ol type="a">
<li>Complete <code>trapezium(f, a, b, n)</code>.</li>
<li>The starter integrates $\sin x$ from $0$ to $\pi$ (exact answer $2$) for $n = 4, 8, 16, 32$. By what factor does the error change when $n$ doubles?</li>
</ol>`,
  starter: String.raw`import numpy as np


def trapezium(f, a, b, n):
    """Trapezium-rule estimate of the integral of f from a to b using n strips."""
    h = (b - a) / n
    total = 0.5 * f(a) + 0.5 * f(b)
    # TODO: add f(a + k*h) for k = 1, 2, ..., n - 1 to total
    return None


previous = None
for n in (4, 8, 16, 32):
    approx = trapezium(np.sin, 0.0, np.pi, n)
    if approx is not None:
        error = abs(approx - 2.0)
        ratio = "" if previous is None else f"   ratio to previous = {previous / error:.2f}"
        print(f"n = {n:3d}   integral = {approx:.8f}   error = {error:.3e}{ratio}")
        previous = error
`,
  tests: String.raw`import numpy as np

check_close("exact for a straight line (3x + 1 on [0, 2])", lambda: trapezium(lambda x: 3 * x + 1, 0.0, 2.0, 5), 8.0, rtol=1e-12)
check_close("integral of sin on [0, pi], n = 100", lambda: trapezium(np.sin, 0.0, np.pi, 100), 2.0, atol=2e-4, rtol=0)
check_close("integral of x^2 on [0, 1], n = 1000", lambda: trapezium(lambda x: x ** 2, 0.0, 1.0, 1000), 1.0 / 3.0, atol=1e-6, rtol=0)


def _order():
    e1 = abs(trapezium(np.sin, 0.0, np.pi, 20) - 2.0)
    e2 = abs(trapezium(np.sin, 0.0, np.pi, 40) - 2.0)
    return 3.6 < e1 / e2 < 4.4, f"error ratio when n doubles: {e1 / e2:.2f} (expect about 4)"


check_true("error falls about 4 times when n doubles", _order)
`,
  hints: [
      String.raw`<p>Use <code>for k in range(1, n):</code>. That runs over $k = 1, \dots, n-1$, which are the interior points.</p>`,
      String.raw`<p>Remember to multiply the finished sum by <code>h</code> before you return it. The starter has already put the two half-weighted end points into <code>total</code>.</p>`,
    ],
  approach: String.raw`<p>The end points count with weight $\tfrac12$ and every interior point counts with weight $1$. Add the interior values in a loop and scale the whole sum by $h$.</p>`,
  steps: [
      { title: "The interior points", body: String.raw`<pre><code>for k in range(1, n):
    total += f(a + k * h)
return h * total</code></pre>` },
      { title: "Reading the table", body: String.raw`<p>The error of the trapezium rule scales as $h^2$, so doubling $n$ should reduce the error by a factor close to $4$. This is second order, which is why it beats the Euler method of the previous problem when you only have a few points. Simpson's rule, in the numerical methods section, improves this to fourth order.</p>` },
    ],
  solution: String.raw`import numpy as np


def trapezium(f, a, b, n):
    """Trapezium-rule estimate of the integral of f from a to b using n strips."""
    h = (b - a) / n
    total = 0.5 * f(a) + 0.5 * f(b)
    for k in range(1, n):
        total += f(a + k * h)
    return h * total


previous = None
for n in (4, 8, 16, 32):
    approx = trapezium(np.sin, 0.0, np.pi, n)
    if approx is not None:
        error = abs(approx - 2.0)
        ratio = "" if previous is None else f"   ratio to previous = {previous / error:.2f}"
        print(f"n = {n:3d}   integral = {approx:.8f}   error = {error:.3e}{ratio}")
        previous = error
`,
  output: String.raw`n =   4   integral = 1.89611890   error = 1.039e-01
n =   8   integral = 1.97423160   error = 2.577e-02   ratio to previous = 4.03
n =  16   integral = 1.99357034   error = 6.430e-03   ratio to previous = 4.01
n =  32   integral = 1.99839336   error = 1.607e-03   ratio to previous = 4.00`,
  answer: String.raw`<p>Each doubling of $n$ cuts the error by about a factor of $4$, confirming that the trapezium rule is second order in $h$.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "intro-bisection",
  section: "intro",
  level: 1,
  kind: "guided",
  title: "Finding a root by bisection: Wien's law",
  conventions: String.raw`SI units. Use $h = 6.62607015\times10^{-34}\ {\rm J\,s}$, $c = 299792458\ {\rm m\,s^{-1}}$ and $k_B = 1.380649\times10^{-23}\ {\rm J\,K^{-1}}$ (the exact SI values).`,
  refs: ["Newman Ch. 6"],
  statement: String.raw`<p>The peak of the Planck spectrum, per unit wavelength, occurs where $x = hc/(\lambda k_B T)$ satisfies
$$x = 5\left(1 - e^{-x}\right).$$
This cannot be solved in closed form. Bisection finds a root of $f(x) = 0$ once you have an interval $[a, b]$ on which $f$ changes sign: it repeatedly halves the interval, keeping the half that still contains the sign change.</p>
<ol type="a">
<li>Complete <code>bisect(f, a, b, tol)</code>, which returns the root and the number of halvings used. It should raise a <code>ValueError</code> if $f(a)$ and $f(b)$ have the same sign.</li>
<li>The starter solves for $x$ on $[1, 10]$ and converts the answer into Wien's displacement constant $b = \lambda_{\rm max} T = hc/(k_B x)$.</li>
</ol>`,
  starter: String.raw`import numpy as np


def bisect(f, a, b, tol=1e-10):
    """Root of f in [a, b] by bisection. Returns (root, number_of_halvings)."""
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("f(a) and f(b) must have opposite signs")
    count = 0
    # TODO: while the interval is longer than 2 * tol:
    #   find the midpoint m, keep the half where the sign changes, and count the halving
    return None, count


def wien(x):
    return 5.0 * (1.0 - np.exp(-x)) - x


h, c, kB = 6.62607015e-34, 299792458.0, 1.380649e-23
x, count = bisect(wien, 1.0, 10.0)
if x is not None:
    print(f"x = {x:.8f} after {count} halvings")
    print(f"Wien's constant b = {h * c / (kB * x):.6e} m K")
`,
  tests: String.raw`import numpy as np

check_close("square root of 2 from x^2 - 2 on [0, 2]", lambda: bisect(lambda x: x * x - 2, 0.0, 2.0)[0], np.sqrt(2), atol=1e-9, rtol=0)
check_close("Wien equation root on [1, 10]", lambda: bisect(lambda x: 5 * (1 - np.exp(-x)) - x, 1.0, 10.0)[0], 4.965114231744276, atol=1e-8, rtol=0)
check_true("root also found when f decreases through zero", lambda: abs(bisect(lambda x: 1 - x, 0.0, 3.0)[0] - 1.0) < 1e-8)


def _count():
    n = bisect(lambda x: x * x - 2, 0.0, 2.0, 1e-6)[1]
    return 18 <= n <= 22, f"{n} halvings for tol = 1e-6 on an interval of length 2 (expect about 20)"


check_true("number of halvings is sensible", _count)
check_raises("rejects an interval with no sign change", lambda: bisect(lambda x: x * x + 1, -1.0, 1.0), ValueError)
`,
  hints: [
      String.raw`<p>Inside the loop: <code>m = 0.5 * (a + b)</code> and <code>fm = f(m)</code>. If <code>fa * fm &lt; 0</code> the root is in the left half, so set <code>b = m</code>. Otherwise it is in the right half, so set <code>a = m</code> and <code>fa = fm</code>.</p>`,
      String.raw`<p>Loop with <code>while (b - a) / 2 &gt; tol:</code> and add one to <code>count</code> each time round. When it ends, the midpoint <code>0.5 * (a + b)</code> is within <code>tol</code> of the root.</p>`,
    ],
  approach: String.raw`<p>Keep an interval that brackets a sign change. Evaluate $f$ at the midpoint, discard the half without the sign change, and repeat until the interval is shorter than the tolerance.</p>`,
  steps: [
      { title: "The loop", body: String.raw`<pre><code>while (b - a) / 2 &gt; tol:
    m = 0.5 * (a + b)
    fm = f(m)
    if fa * fm &lt; 0:
        b = m
    else:
        a, fa = m, fm
    count += 1
return 0.5 * (a + b), count</code></pre>` },
      { title: "How many halvings?", body: String.raw`<p>Each halving shrinks the interval by a factor of $2$, so reaching a tolerance of $10^{-10}$ from an interval of length $9$ takes about $\log_2(9 / 10^{-10}) \approx 36$ halvings. Bisection is slow compared with Newton's method, but it always works once the root is bracketed.</p>` },
      { title: "Checking the physics", body: String.raw`<p>The result $x \approx 4.9651$ gives $b \approx 2.898\times10^{-3}\ {\rm m\,K}$, which is Wien's displacement constant. For the Sun, with $T \approx 5800\ {\rm K}$, this puts the peak near $500\ {\rm nm}$.</p>` },
    ],
  solution: String.raw`import numpy as np


def bisect(f, a, b, tol=1e-10):
    """Root of f in [a, b] by bisection. Returns (root, number_of_halvings)."""
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("f(a) and f(b) must have opposite signs")
    count = 0
    while (b - a) / 2 > tol:
        m = 0.5 * (a + b)
        fm = f(m)
        if fa * fm < 0:
            b = m
        else:
            a, fa = m, fm
        count += 1
    return 0.5 * (a + b), count


def wien(x):
    return 5.0 * (1.0 - np.exp(-x)) - x


h, c, kB = 6.62607015e-34, 299792458.0, 1.380649e-23
x, count = bisect(wien, 1.0, 10.0)
if x is not None:
    print(f"x = {x:.8f} after {count} halvings")
    print(f"Wien's constant b = {h * c / (kB * x):.6e} m K")
`,
  output: String.raw`x = 4.96511423 after 36 halvings
Wien's constant b = 2.897772e-03 m K`,
  answer: String.raw`<p>$x \approx 4.96511$ and $b = \lambda_{\rm max}T \approx 2.8978\times10^{-3}\ {\rm m\,K}$, in agreement with the accepted value of Wien's displacement constant.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "intro-random-walk",
  section: "intro",
  level: 1,
  kind: "guided",
  title: "A random walk and diffusion",
  conventions: String.raw`Python with NumPy. Use the random generator <code>rng</code> that is passed in, so results are reproducible.`,
  refs: ["Newman Ch. 10"],
  statement: String.raw`<p>A walker starts at $x = 0$ on a line and takes $N$ steps, each of length $1$ and each equally likely to go left or right. After $N$ steps its position is $x_N$. Averaged over many walkers, $\langle x_N \rangle = 0$, but the mean square displacement $\langle x_N^2 \rangle$ grows with $N$.</p>
<ol type="a">
<li>Complete <code>mean_square_displacement(n_steps, n_walkers, rng)</code>, which simulates <code>n_walkers</code> independent walks and returns the average of $x_N^2$.</li>
<li>The starter prints $\langle x_N^2 \rangle / N$ for three values of $N$. What value do you expect? Why is this the signature of diffusion?</li>
</ol>`,
  starter: String.raw`import numpy as np


def mean_square_displacement(n_steps, n_walkers, rng):
    """Average of x_N^2 over n_walkers random walks of n_steps steps of size +1 or -1."""
    # TODO: make an array of shape (n_walkers, n_steps) of random steps, each -1 or +1
    # (for example with rng.choice), add up each row to get the final positions,
    # then return the mean of the squared positions
    raise NotImplementedError


rng = np.random.default_rng(11)
for n_steps in (10, 100, 1000):
    msd = mean_square_displacement(n_steps, 2000, rng)
    print(f"N = {n_steps:5d}   <x^2> = {msd:9.2f}   <x^2> / N = {msd / n_steps:.3f}")
`,
  tests: String.raw`import numpy as np

check_close("one step always gives x^2 = 1", lambda: mean_square_displacement(1, 50, np.random.default_rng(0)), 1.0, rtol=1e-12)
check_close("<x^2> is close to N for N = 100", lambda: mean_square_displacement(100, 10_000, np.random.default_rng(2)), 100.0, rtol=0.06)


def _linear():
    a = mean_square_displacement(100, 10_000, np.random.default_rng(3))
    b = mean_square_displacement(400, 10_000, np.random.default_rng(4))
    return 3.5 < b / a < 4.5, f"<x^2> ratio for 4x more steps: {b / a:.2f} (expect about 4)"


check_true("<x^2> grows in proportion to N", _linear)
check_true("same seed gives the same answer", lambda: mean_square_displacement(50, 100, np.random.default_rng(9)) == mean_square_displacement(50, 100, np.random.default_rng(9)))
`,
  hints: [
      String.raw`<p><code>rng.choice([-1, 1], size=(n_walkers, n_steps))</code> gives an array of random steps. Summing with <code>axis=1</code> adds along each row, giving one final position per walker.</p>`,
      String.raw`<p>Square the final positions and then take the mean: <code>np.mean(positions ** 2)</code>. Do not square the mean, which would be close to zero.</p>`,
    ],
  approach: String.raw`<p>Generate all steps at once as a two-dimensional array, sum each row to get $x_N$ for each walker, square, and average over walkers.</p>`,
  steps: [
      { title: "Steps and positions", body: String.raw`<pre><code>steps = rng.choice([-1, 1], size=(n_walkers, n_steps))
positions = steps.sum(axis=1)
return np.mean(positions ** 2)</code></pre>` },
      { title: "Why the ratio is 1", body: String.raw`<p>Write $x_N = \sum_i s_i$ with independent steps $s_i = \pm 1$. Then $\langle x_N^2 \rangle = \sum_i \langle s_i^2 \rangle + \sum_{i \ne j} \langle s_i s_j \rangle = N + 0$, because $s_i^2 = 1$ and different steps are uncorrelated with zero mean. So $\langle x_N^2 \rangle = N$ and the ratio is $1$, up to statistical noise.</p>` },
      { title: "Diffusion", body: String.raw`<p>A mean square displacement that grows linearly with time is the signature of diffusion: $\langle x^2 \rangle = 2Dt$. Here each step takes one unit of time, so $D = 1/2$ in these units. A ballistic particle moving at constant speed would instead have $\langle x^2 \rangle \propto t^2$.</p>` },
    ],
  solution: String.raw`import numpy as np


def mean_square_displacement(n_steps, n_walkers, rng):
    """Average of x_N^2 over n_walkers random walks of n_steps steps of size +1 or -1."""
    steps = rng.choice([-1, 1], size=(n_walkers, n_steps))
    positions = steps.sum(axis=1)
    return np.mean(positions ** 2)


rng = np.random.default_rng(11)
for n_steps in (10, 100, 1000):
    msd = mean_square_displacement(n_steps, 2000, rng)
    print(f"N = {n_steps:5d}   <x^2> = {msd:9.2f}   <x^2> / N = {msd / n_steps:.3f}")
`,
  output: String.raw`N =    10   <x^2> =      9.84   <x^2> / N = 0.984
N =   100   <x^2> =    100.70   <x^2> / N = 1.007
N =  1000   <x^2> =   1025.31   <x^2> / N = 1.025`,
  answer: String.raw`<p>The ratio $\langle x_N^2 \rangle / N$ comes out close to $1$ for every $N$ (it scatters by a few per cent because only $2000$ walkers are used). Linear growth of the mean square displacement with time is the signature of diffusion.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "intro-line-fit",
  section: "intro",
  level: 1,
  kind: "guided",
  title: "Least-squares line fit: a Hubble-law example",
  conventions: String.raw`Distances in Mpc, velocities in $\mathrm{km\,s^{-1}}$. The data in the starter are <em>synthetic</em>, generated for this exercise with a true slope of $70\ {\rm km\,s^{-1}\,Mpc^{-1}}$ and Gaussian scatter.`,
  refs: ["Newman Ch. 6", "NumPy documentation: numpy.polyfit"],
  statement: String.raw`<p>Hubble's law says that the recession velocity of a galaxy grows linearly with its distance, $v = H_0 d$. A straight line $y = m x + c$ fitted by least squares minimises $\sum_i (y_i - m x_i - c)^2$. Setting the derivatives to zero gives
$$m = \frac{\sum_i (x_i - \bar x)(y_i - \bar y)}{\sum_i (x_i - \bar x)^2}, \qquad c = \bar y - m\,\bar x,$$
where $\bar x$ and $\bar y$ are the means.</p>
<ol type="a">
<li>Complete <code>fit_line(x, y)</code>, which returns the slope and intercept using these formulas (do not call <code>np.polyfit</code> inside it).</li>
<li>The starter fits the synthetic data and compares your answer with <code>np.polyfit</code>. How close is the fitted slope to the true value $70$?</li>
</ol>`,
  starter: String.raw`import numpy as np


def fit_line(x, y):
    """Least-squares straight line y = m x + c. Returns (m, c)."""
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    # TODO: compute the means, then the slope m and intercept c from the formulas
    raise NotImplementedError


# Synthetic "galaxies": distances in Mpc and noisy velocities in km/s (true H0 = 70)
rng = np.random.default_rng(7)
d = np.linspace(10.0, 200.0, 15)
v = 70.0 * d + rng.normal(0.0, 400.0, size=d.size)

m, c = fit_line(d, v)
m_ref, c_ref = np.polyfit(d, v, 1)
print(f"your fit:   slope = {m:.3f}   intercept = {c:.1f}")
print(f"np.polyfit: slope = {m_ref:.3f}   intercept = {c_ref:.1f}")
`,
  tests: String.raw`import numpy as np

check_close("exact line y = 3x - 2", lambda: fit_line([0, 1, 2, 3, 4], [-2, 1, 4, 7, 10]), (3.0, -2.0), rtol=1e-10, atol=1e-10)


def _vs_polyfit():
    rng = np.random.default_rng(21)
    x = rng.uniform(0, 10, 30)
    y = -1.5 * x + 4 + rng.normal(0, 1, 30)
    return np.allclose(fit_line(x, y), np.polyfit(x, y, 1), rtol=1e-9)


check_true("agrees with np.polyfit on random data", _vs_polyfit)
check_true("accepts plain Python lists and returns two numbers", lambda: len(fit_line([1, 2, 3], [2, 4, 6.5])) == 2)
check_close("a flat line has zero slope", lambda: fit_line([0, 1, 2, 3], [5, 5, 5, 5]), (0.0, 5.0), atol=1e-12)
`,
  hints: [
      String.raw`<p><code>xm = x.mean()</code> and <code>ym = y.mean()</code>. Then <code>np.sum((x - xm) * (y - ym))</code> is the numerator of the slope.</p>`,
      String.raw`<p>The denominator is <code>np.sum((x - xm) ** 2)</code>. Once you have <code>m</code>, the intercept is <code>ym - m * xm</code>. Return them as <code>m, c</code>.</p>`,
    ],
  approach: String.raw`<p>Subtract the means, form the two sums, divide for the slope, and then get the intercept from the fact that the line passes through $(\bar x, \bar y)$.</p>`,
  steps: [
      { title: "The formulas in code", body: String.raw`<pre><code>xm, ym = x.mean(), y.mean()
m = np.sum((x - xm) * (y - ym)) / np.sum((x - xm) ** 2)
c = ym - m * xm
return m, c</code></pre>` },
      { title: "Interpreting the result", body: String.raw`<p>The fitted slope is within a few per cent of the true value of $70$, and your numbers should agree with <code>np.polyfit</code> to rounding error because both solve the same least-squares problem. The slope here is an estimate of $H_0$ in $\mathrm{km\,s^{-1}\,Mpc^{-1}}$. A fit alone gives no uncertainty: for that you need the scatter of the residuals, which is a natural next step.</p>` },
    ],
  solution: String.raw`import numpy as np


def fit_line(x, y):
    """Least-squares straight line y = m x + c. Returns (m, c)."""
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    xm, ym = x.mean(), y.mean()
    m = np.sum((x - xm) * (y - ym)) / np.sum((x - xm) ** 2)
    c = ym - m * xm
    return m, c


# Synthetic "galaxies": distances in Mpc and noisy velocities in km/s (true H0 = 70)
rng = np.random.default_rng(7)
d = np.linspace(10.0, 200.0, 15)
v = 70.0 * d + rng.normal(0.0, 400.0, size=d.size)

m, c = fit_line(d, v)
m_ref, c_ref = np.polyfit(d, v, 1)
print(f"your fit:   slope = {m:.3f}   intercept = {c:.1f}")
print(f"np.polyfit: slope = {m_ref:.3f}   intercept = {c_ref:.1f}")
`,
  output: String.raw`your fit:   slope = 70.244   intercept = -79.8
np.polyfit: slope = 70.244   intercept = -79.8`,
  answer: String.raw`<p>Your slope should match <code>np.polyfit</code> exactly (to rounding) and lie close to the true value $70\ {\rm km\,s^{-1}\,Mpc^{-1}}$.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "intro-hubble-z",
  section: "intro",
  level: 1,
  kind: "guided",
  title: "Expansion history H(z) and when acceleration began",
  conventions: String.raw`Flat $\Lambda$CDM with matter density $\Omega_m$ and $\Omega_\Lambda = 1 - \Omega_m$, neglecting radiation. Redshift $z$, with $a = 1/(1+z)$. Velocities in $\mathrm{km\,s^{-1}\,Mpc^{-1}}$.`,
  refs: ["D. W. Hogg, \"Distance measures in cosmology\", arXiv:astro-ph/9905116", "Newman Ch. 2"],
  statement: String.raw`<p>In flat $\Lambda$CDM the expansion rate is
$$H(z) = H_0\sqrt{\Omega_m (1+z)^3 + 1 - \Omega_m},$$
and the deceleration parameter is
$$q(z) = \frac{3}{2}\,\frac{\Omega_m (1+z)^3}{\Omega_m (1+z)^3 + 1 - \Omega_m} - 1.$$
The expansion decelerates when $q \gt 0$ and accelerates when $q \lt 0$.</p>
<ol type="a">
<li>Complete <code>hubble(z, H0, Om)</code> so that it works on a single number or on a whole NumPy array of redshifts, and <code>transition_redshift(Om)</code>, which finds the redshift where $q$ crosses zero. Evaluate $q$ on a fine grid of $z$ and linearly interpolate between the two grid points where its sign changes.</li>
<li>Compare with the exact answer you get by setting $q = 0$ by hand.</li>
</ol>`,
  starter: String.raw`import numpy as np


def hubble(z, H0, Om):
    """H(z) in km/s/Mpc for flat LCDM. Works for a number or a NumPy array z."""
    # TODO: return H0 * sqrt(Om (1+z)^3 + 1 - Om)
    raise NotImplementedError


def q_of_z(z, Om):
    """Deceleration parameter q(z) for flat LCDM."""
    matter = Om * (1.0 + z) ** 3
    return 1.5 * matter / (matter + 1.0 - Om) - 1.0


def transition_redshift(Om):
    """Redshift at which q(z) changes sign (deceleration to acceleration)."""
    z = np.linspace(0.0, 3.0, 3001)
    q = q_of_z(z, Om)
    # TODO: find the index i where q[i] and q[i + 1] have opposite signs
    # (hint: q[:-1] * q[1:] < 0), then interpolate linearly between z[i] and z[i + 1]
    raise NotImplementedError


H0, Om = 70.0, 0.3
print(f"H(z = 1) = {hubble(1.0, H0, Om):.2f} km/s/Mpc")
print(f"transition redshift = {transition_redshift(Om):.5f}")
`,
  tests: String.raw`import numpy as np

check_close("H(z = 0) equals H0", lambda: hubble(0.0, 70.0, 0.3), 70.0, rtol=1e-12)
check_close("H(z = 1) for H0 = 70, Om = 0.3", lambda: hubble(1.0, 70.0, 0.3), 70.0 * 3.1 ** 0.5, rtol=1e-10)
check_close("works on an array of redshifts", lambda: hubble(np.array([0.0, 1.0]), 70.0, 0.3), [70.0, 70.0 * 3.1 ** 0.5], rtol=1e-10)
check_close("transition redshift for Om = 0.3", lambda: transition_redshift(0.3), (2 * 0.7 / 0.3) ** (1 / 3) - 1, atol=1e-5, rtol=0)
check_close("transition redshift for Om = 0.315", lambda: transition_redshift(0.315), (2 * 0.685 / 0.315) ** (1 / 3) - 1, atol=1e-5, rtol=0)
`,
  hints: [
      String.raw`<p>For the first function, write the formula directly using NumPy: <code>H0 * np.sqrt(Om * (1 + z) ** 3 + 1 - Om)</code>. NumPy functions act on arrays element by element, so no loop is needed.</p>`,
      String.raw`<p><code>i = np.where(q[:-1] * q[1:] &lt; 0)[0][0]</code> is the first index where the sign changes. Linear interpolation gives the zero at <code>z[i] - q[i] * (z[i+1] - z[i]) / (q[i+1] - q[i])</code>.</p>`,
    ],
  approach: String.raw`<p>$H(z)$ is a one-line vectorised formula. For the transition, sample $q(z)$ on a grid, find the neighbouring pair of points where the product of consecutive values is negative, and interpolate to the zero crossing.</p>`,
  steps: [
      { title: "H(z)", body: String.raw`<pre><code>return H0 * np.sqrt(Om * (1 + z) ** 3 + 1 - Om)</code></pre>` },
      { title: "The sign change", body: String.raw`<pre><code>i = np.where(q[:-1] * q[1:] &lt; 0)[0][0]
return z[i] - q[i] * (z[i + 1] - z[i]) / (q[i + 1] - q[i])</code></pre>` },
      { title: "The exact answer", body: String.raw`<p>Setting $q = 0$ requires $\tfrac32\,\Omega_m(1+z)^3 = \Omega_m (1+z)^3 + 1 - \Omega_m$, so $\Omega_m (1+z)^3 = 2(1 - \Omega_m)$ and
$$z_t = \left[\frac{2(1 - \Omega_m)}{\Omega_m}\right]^{1/3} - 1.$$
For $\Omega_m = 0.3$ this gives $z_t \approx 0.671$. The interpolated numerical answer agrees to within about $10^{-7}$, because the grid is fine and $q$ is smooth.</p>` },
    ],
  solution: String.raw`import numpy as np


def hubble(z, H0, Om):
    """H(z) in km/s/Mpc for flat LCDM. Works for a number or a NumPy array z."""
    return H0 * np.sqrt(Om * (1 + z) ** 3 + 1 - Om)


def q_of_z(z, Om):
    """Deceleration parameter q(z) for flat LCDM."""
    matter = Om * (1.0 + z) ** 3
    return 1.5 * matter / (matter + 1.0 - Om) - 1.0


def transition_redshift(Om):
    """Redshift at which q(z) changes sign (deceleration to acceleration)."""
    z = np.linspace(0.0, 3.0, 3001)
    q = q_of_z(z, Om)
    i = np.where(q[:-1] * q[1:] < 0)[0][0]
    return z[i] - q[i] * (z[i + 1] - z[i]) / (q[i + 1] - q[i])


H0, Om = 70.0, 0.3
print(f"H(z = 1) = {hubble(1.0, H0, Om):.2f} km/s/Mpc")
print(f"transition redshift = {transition_redshift(Om):.5f}")
`,
  output: String.raw`H(z = 1) = 123.25 km/s/Mpc
transition redshift = 0.67110`,
  answer: String.raw`<p>$H(z=1) \approx 123.25\ {\rm km\,s^{-1}\,Mpc^{-1}}$ for $H_0 = 70$, $\Omega_m = 0.3$, and the expansion switched from deceleration to acceleration at $z_t \approx 0.671$, matching $\left[2(1-\Omega_m)/\Omega_m\right]^{1/3} - 1$.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "nm-simpson",
  section: "nm",
  level: 1,
  kind: "guided",
  title: "Simpson's rule",
  conventions: String.raw`Python with NumPy. Edit the code, press <em>Run checks</em>, and use the help buttons if you get stuck.`,
  refs: ["Newman Ch. 5"],
  statement: String.raw`<p>Simpson's rule approximates an integral by fitting parabolas through successive triples of points. For $n$ subintervals of width $h = (b - a)/n$, with $n$ even, it gives
$$\int_a^b f(x)\,dx \approx \frac{h}{3}\Big[f_0 + 4f_1 + 2f_2 + 4f_3 + \dots + 2f_{n-2} + 4f_{n-1} + f_n\Big], \qquad f_k = f(a + kh).$$</p>
<ol type="a">
<li>Complete <code>simpson(f, a, b, n)</code> without a Python loop, using NumPy slicing.</li>
<li>Run the table at the bottom of the starter code, which prints the error in $\int_0^\pi \sin x\,dx = 2$ as $n$ doubles. By what factor should the error shrink each time?</li>
</ol>`,
  starter: String.raw`import numpy as np


def simpson(f, a, b, n):
    """Composite Simpson's rule with n subintervals (n must be even)."""
    if n % 2 != 0:
        raise ValueError("n must be even")
    h = (b - a) / n
    x = np.linspace(a, b, n + 1)
    y = f(x)
    # TODO: combine the values in y with weights 1, 4, 2, 4, ..., 4, 1 and scale by h/3
    return None


for n in (4, 8, 16, 32):
    approx = simpson(np.sin, 0.0, np.pi, n)
    if approx is not None:
        print(f"n = {n:3d}   integral = {approx:.10f}   error = {abs(approx - 2.0):.3e}")
`,
  tests: String.raw`import numpy as np

check_close("exact for a cubic ($x^3$ on [0, 1], n = 2)", lambda: simpson(lambda x: x**3, 0.0, 1.0, 2), 0.25, rtol=1e-12)
check_close("integral of sin on [0, pi], n = 16", lambda: simpson(np.sin, 0.0, np.pi, 16), 2.0, atol=5e-5)


def _order():
    e8 = abs(simpson(np.sin, 0.0, np.pi, 8) - 2.0)
    e16 = abs(simpson(np.sin, 0.0, np.pi, 16) - 2.0)
    r = e8 / e16
    return 14 < r < 18, f"error ratio {r:.2f} (expect about 16)"


check_true("error shrinks about 16 times when n doubles", _order)
check_raises("odd n is rejected", lambda: simpson(np.sin, 0.0, np.pi, 7), ValueError)
`,
  hints: [
      String.raw`<p>The interior points alternate between weight 4 (odd index) and weight 2 (even index). In NumPy, <code>y[1:-1:2]</code> selects the odd interior points and <code>y[2:-1:2]</code> the even ones.</p>`,
      String.raw`<p>The two end points <code>y[0]</code> and <code>y[-1]</code> each have weight 1. Do not forget the overall factor $h/3$.</p>`,
    ],
  approach: String.raw`<p>Evaluate $f$ on the $n+1$ equally spaced points (already done for you), add the end points, add four times the sum of the odd interior points and two times the sum of the even interior points, then multiply by $h/3$.</p>`,
  steps: [
      { title: "Weighted sum", body: String.raw`<p>Use slices instead of a loop:</p><pre><code>total = y[0] + y[-1] + 4 * y[1:-1:2].sum() + 2 * y[2:-1:2].sum()</code></pre>` },
      { title: "Scale by h/3", body: String.raw`<p>Return <code>h / 3 * total</code>. Simpson's rule is exact for polynomials up to degree three, which makes a good first test: integrate $x^3$ over $[0, 1]$ with $n = 2$ and you should get exactly $0.25$.</p>` },
      { title: "Convergence", body: String.raw`<p>The error of composite Simpson's rule scales as $h^4$. Doubling $n$ halves $h$, so the error should shrink by a factor of $2^4 = 16$ each row. The printed table shows this clearly.</p>` },
    ],
  solution: String.raw`import numpy as np


def simpson(f, a, b, n):
    """Composite Simpson's rule with n subintervals (n must be even)."""
    if n % 2 != 0:
        raise ValueError("n must be even")
    h = (b - a) / n
    x = np.linspace(a, b, n + 1)
    y = f(x)
    total = y[0] + y[-1] + 4 * y[1:-1:2].sum() + 2 * y[2:-1:2].sum()
    return h / 3 * total


for n in (4, 8, 16, 32):
    approx = simpson(np.sin, 0.0, np.pi, n)
    if approx is not None:
        print(f"n = {n:3d}   integral = {approx:.10f}   error = {abs(approx - 2.0):.3e}")
`,
  output: String.raw`n =   4   integral = 2.0045597550   error = 4.560e-03
n =   8   integral = 2.0002691699   error = 2.692e-04
n =  16   integral = 2.0000165910   error = 1.659e-05
n =  32   integral = 2.0000010334   error = 1.033e-06`,
  answer: String.raw`<p>The error drops by a factor of about $16$ each time $n$ doubles (fourth order in $h$), from about $4.6\times10^{-3}$ at $n = 4$ to about $1.0\times10^{-6}$ at $n = 32$.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "nm-rk4",
  section: "nm",
  level: 2,
  kind: "guided",
  title: "Fourth-order Runge-Kutta",
  conventions: String.raw`Python with NumPy. State vectors are NumPy arrays; the harmonic oscillator $\ddot x = -x$ is written as the first-order system $y = (x, v)$.`,
  refs: ["Newman Ch. 8"],
  statement: String.raw`<p>The classical fourth-order Runge-Kutta method advances $y' = f(t, y)$ by one step $h$ using
$$k_1 = f(t, y),\quad k_2 = f\!\left(t + \tfrac h2,\, y + \tfrac h2 k_1\right),\quad k_3 = f\!\left(t + \tfrac h2,\, y + \tfrac h2 k_2\right),\quad k_4 = f(t + h,\, y + h k_3),$$
$$y_{\rm new} = y + \frac{h}{6}\left(k_1 + 2k_2 + 2k_3 + k_4\right).$$</p>
<ol type="a">
<li>Complete <code>rk4_step(f, t, y, h)</code>.</li>
<li>The starter integrates the oscillator from $t = 0$ to $t = 3$ for several step counts and prints the error against the exact solution $(\cos 3, -\sin 3)$. By what factor should the error fall when you double the number of steps?</li>
</ol>`,
  starter: String.raw`import numpy as np


def f(t, y):
    """Harmonic oscillator x'' = -x, with y = [x, v]."""
    return np.array([y[1], -y[0]])


def rk4_step(f, t, y, h):
    """Advance y' = f(t, y) from t to t + h with one RK4 step."""
    # TODO: compute k1, k2, k3, k4 and return the updated y
    return y


def solve(f, y0, t_end, n):
    """Take n equal RK4 steps from t = 0 to t_end."""
    h = t_end / n
    t, y = 0.0, np.array(y0, dtype=float)
    for _ in range(n):
        y = rk4_step(f, t, y, h)
        t += h
    return y


exact = np.array([np.cos(3.0), -np.sin(3.0)])
previous = None
for n in (20, 40, 80, 160):
    err = np.linalg.norm(solve(f, [1.0, 0.0], 3.0, n) - exact)
    ratio = "" if previous is None else f"   ratio = {previous / err:.1f}"
    print(f"n = {n:4d}   error = {err:.3e}{ratio}")
    previous = err
`,
  tests: String.raw`import numpy as np

h = 0.1
check_close("one step of y' = y reproduces the Taylor series up to h^4",
            lambda: rk4_step(lambda t, y: y, 0.0, np.array([1.0]), h)[0],
            1 + h + h**2 / 2 + h**3 / 6 + h**4 / 24, rtol=1e-13)
check_close("oscillator at t = 3 with 80 steps", lambda: solve(f, [1.0, 0.0], 3.0, 80),
            [np.cos(3.0), -np.sin(3.0)], atol=1e-6)


def _order():
    ex = np.array([np.cos(3.0), -np.sin(3.0)])
    e1 = np.linalg.norm(solve(f, [1.0, 0.0], 3.0, 20) - ex)
    e2 = np.linalg.norm(solve(f, [1.0, 0.0], 3.0, 40) - ex)
    r = e1 / e2
    return 14 < r < 18, f"error ratio {r:.1f} (expect about 16 for a fourth-order method)"


check_true("fourth-order convergence", _order)
`,
  hints: [
      String.raw`<p>Compute the four slopes in order, each using the previous one: <code>k1 = f(t, y)</code>, then <code>k2 = f(t + h/2, y + h/2 * k1)</code>, and so on.</p>`,
      String.raw`<p>The final combination is <code>y + h/6 * (k1 + 2*k2 + 2*k3 + k4)</code>. A neat test: for $y' = y$ one RK4 step must reproduce the Taylor series of $e^h$ up to $h^4/24$ exactly.</p>`,
    ],
  approach: String.raw`<p>Write out the four slopes using the formulas above, each one built from the previous slope, and return the weighted average with weights $1, 2, 2, 1$ over $6$.</p>`,
  steps: [
      { title: "The four slopes", body: String.raw`<pre><code>k1 = f(t, y)
k2 = f(t + h / 2, y + h / 2 * k1)
k3 = f(t + h / 2, y + h / 2 * k2)
k4 = f(t + h, y + h * k3)</code></pre>` },
      { title: "The update", body: String.raw`<pre><code>return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)</code></pre>` },
      { title: "Order of the method", body: String.raw`<p>RK4 has a local error of order $h^5$ and a global error of order $h^4$, so halving $h$ should reduce the error by $2^4 = 16$. The printed ratios settle at $16$ once the steps are small enough. Measuring the full state error with <code>np.linalg.norm</code> matters: looking only at $x$ at a single time can hide the true order.</p>` },
    ],
  solution: String.raw`import numpy as np


def f(t, y):
    """Harmonic oscillator x'' = -x, with y = [x, v]."""
    return np.array([y[1], -y[0]])


def rk4_step(f, t, y, h):
    """Advance y' = f(t, y) from t to t + h with one RK4 step."""
    k1 = f(t, y)
    k2 = f(t + h / 2, y + h / 2 * k1)
    k3 = f(t + h / 2, y + h / 2 * k2)
    k4 = f(t + h, y + h * k3)
    return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)


def solve(f, y0, t_end, n):
    """Take n equal RK4 steps from t = 0 to t_end."""
    h = t_end / n
    t, y = 0.0, np.array(y0, dtype=float)
    for _ in range(n):
        y = rk4_step(f, t, y, h)
        t += h
    return y


exact = np.array([np.cos(3.0), -np.sin(3.0)])
previous = None
for n in (20, 40, 80, 160):
    err = np.linalg.norm(solve(f, [1.0, 0.0], 3.0, n) - exact)
    ratio = "" if previous is None else f"   ratio = {previous / err:.1f}"
    print(f"n = {n:4d}   error = {err:.3e}{ratio}")
    previous = err
`,
  output: String.raw`n =   20   error = 1.265e-05
n =   40   error = 7.910e-07   ratio = 16.0
n =   80   error = 4.944e-08   ratio = 16.0
n =  160   error = 3.090e-09   ratio = 16.0`,
  answer: String.raw`<p>The error ratio is $16$ to within a fraction of a percent (fourth-order convergence): halving the step reduces the error by $2^4$.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "nm-kepler-newton",
  section: "nm",
  level: 2,
  kind: "guided",
  title: "Newton's method and Kepler's equation",
  conventions: String.raw`Angles in radians. $M$ is the mean anomaly (proportional to time since periapsis), $E$ the eccentric anomaly, $e$ the eccentricity.`,
  refs: ["Newman Ch. 6", "Schutz Ch. 11"],
  statement: String.raw`<p>Kepler's equation
$$M = E - e\sin E$$
relates the mean anomaly $M$ to the eccentric anomaly $E$ of an orbit. It cannot be solved for $E$ in closed form, so we solve it numerically.</p>
<ol type="a">
<li>Complete <code>newton(f, fprime, x0, tol, maxiter)</code>, which iterates $x \to x - f(x)/f'(x)$ until the step is smaller than <code>tol</code>. It should return the root and the number of iterations, and raise <code>RuntimeError</code> if it has not converged after <code>maxiter</code> iterations.</li>
<li>Complete <code>solve_kepler(M, e)</code> using <code>newton</code> on $g(E) = E - e\sin E - M$.</li>
<li>Solve it for Mercury ($e = 0.2056$) at $M = 1$ rad, and for a very eccentric orbit ($e = 0.9$) at $M = 0.5$ rad. Which needs more iterations, and why?</li>
</ol>`,
  starter: String.raw`import numpy as np


def newton(f, fprime, x0, tol=1e-12, maxiter=50):
    """Find a root of f by Newton's method.

    Returns (root, number_of_iterations). Raises RuntimeError if the
    iteration has not converged after maxiter steps.
    """
    x = x0
    # TODO: repeat x -> x - f(x)/f'(x); stop when the step is smaller than tol
    raise NotImplementedError


def solve_kepler(M, e):
    """Return (E, iterations) solving M = E - e sin(E)."""
    # TODO: apply newton() to g(E) = E - e sin(E) - M with a sensible starting guess
    raise NotImplementedError


for M, e in [(1.0, 0.2056), (0.5, 0.9)]:
    E, n = solve_kepler(M, e)
    print(f"M = {M}, e = {e}:  E = {E:.10f}  after {n} iterations")
`,
  tests: String.raw`import numpy as np

check_close("root of x^2 - 2", lambda: newton(lambda x: x * x - 2, lambda x: 2 * x, 1.0)[0], 2 ** 0.5, rtol=1e-12)
check_close("Kepler: M = 1, e = 0.2056", lambda: solve_kepler(1.0, 0.2056)[0], 1.1909447672233229, rtol=1e-9)


def _residual():
    E, n = solve_kepler(0.5, 0.9)
    res = abs(E - 0.9 * np.sin(E) - 0.5)
    return res < 1e-10, f"residual {res:.1e} after {n} iterations"


check_true("Kepler: M = 0.5, e = 0.9 satisfies the equation", _residual)


def _fast():
    n = solve_kepler(1.0, 0.2056)[1]
    return n <= 6, f"{n} iterations (expect about 4)"


check_true("converges quickly for a mild orbit", _fast)
check_raises("raises RuntimeError when it cannot converge",
             lambda: newton(lambda x: x * x + 1, lambda x: 2 * x, 0.5, maxiter=20), RuntimeError)
`,
  hints: [
      String.raw`<p>Loop for <code>i in range(1, maxiter + 1)</code>. Inside, compute <code>dx = f(x) / fprime(x)</code>, update <code>x -= dx</code>, and return <code>(x, i)</code> as soon as <code>abs(dx) &lt; tol</code>.</p>`,
      String.raw`<p>For Kepler's equation, $g'(E) = 1 - e\cos E$, which stays positive for $e \lt 1$ so the division is safe. Using $E_0 = M$ as the starting guess works well.</p>`,
    ],
  approach: String.raw`<p>Implement the generic root finder first and test it on a simple function such as $x^2 - 2$. Then build the Kepler solver on top of it with $g(E) = E - e\sin E - M$ and $g'(E) = 1 - e\cos E$.</p>`,
  steps: [
      { title: "Newton iteration", body: String.raw`<pre><code>x = x0
for i in range(1, maxiter + 1):
    dx = f(x) / fprime(x)
    x -= dx
    if abs(dx) &lt; tol:
        return x, i
raise RuntimeError(&quot;Newton&#x27;s method did not converge&quot;)</code></pre>` },
      { title: "Kepler solver", body: String.raw`<pre><code>g = lambda E: E - e * np.sin(E) - M
dg = lambda E: 1 - e * np.cos(E)
return newton(g, dg, M)</code></pre>` },
      { title: "Reading the output", body: String.raw`<p>Newton's method converges quadratically near a simple root: the number of correct digits roughly doubles each step. For the mild orbit ($e = 0.2056$) the starting guess $E_0 = M$ is already close, so about four steps suffice. For $e = 0.9$ the function is much flatter near the start (the slope $1 - e\cos E$ is small), so the first steps overshoot and more iterations are needed.</p>` },
    ],
  solution: String.raw`import numpy as np


def newton(f, fprime, x0, tol=1e-12, maxiter=50):
    """Find a root of f by Newton's method.

    Returns (root, number_of_iterations). Raises RuntimeError if the
    iteration has not converged after maxiter steps.
    """
    x = x0
    for i in range(1, maxiter + 1):
        dx = f(x) / fprime(x)
        x -= dx
        if abs(dx) < tol:
            return x, i
    raise RuntimeError("Newton's method did not converge")


def solve_kepler(M, e):
    """Return (E, iterations) solving M = E - e sin(E)."""
    g = lambda E: E - e * np.sin(E) - M
    dg = lambda E: 1 - e * np.cos(E)
    return newton(g, dg, M)


for M, e in [(1.0, 0.2056), (0.5, 0.9)]:
    E, n = solve_kepler(M, e)
    print(f"M = {M}, e = {e}:  E = {E:.10f}  after {n} iterations")
`,
  output: String.raw`M = 1.0, e = 0.2056:  E = 1.1909447672  after 4 iterations
M = 0.5, e = 0.9:  E = 1.3844127202  after 7 iterations`,
  answer: String.raw`<p>For $e = 0.2056$, $M = 1$: $E \approx 1.1909447672$ after 4 iterations. For $e = 0.9$, $M = 0.5$: $E \approx 1.3844127202$ after 7 iterations. The more eccentric case is harder because the slope $1 - e\cos E$ is small near the starting guess.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "nm-finite-diff",
  section: "nm",
  level: 2,
  kind: "open",
  title: "Finite differences and round-off",
  conventions: String.raw`Double precision has machine epsilon $\epsilon \approx 2.2\times10^{-16}$. Test function: $f(x) = e^x$ at $x = 1$, where $f'(1) = e$.`,
  refs: ["Newman Ch. 4 - 5"],
  statement: String.raw`<p>Two common approximations to a derivative are the forward and central differences,
$$f'(x) \approx \frac{f(x + h) - f(x)}{h}, \qquad f'(x) \approx \frac{f(x + h) - f(x - h)}{2h}.$$
Their truncation errors scale as $h$ and $h^2$ respectively, but as $h$ gets small, round-off error grows like $\epsilon/h$.</p>
<ol type="a">
<li>Implement <code>forward_diff</code> and <code>central_diff</code>.</li>
<li>Implement <code>best_h(diff, f, fprime, x)</code>, which scans <code>np.logspace(-16, 0, 161)</code> and returns the step size that gives the smallest absolute error.</li>
<li>For $f = e^x$ at $x = 1$, what are the best step sizes, and how do they compare with the estimates $h \sim \sqrt\epsilon$ (forward) and $h \sim \epsilon^{1/3}$ (central)? Try plotting the error against $h$ on log axes if you run this on your own machine.</li>
</ol>
<p>This one is open-ended: there is no scaffolding beyond the function names.</p>`,
  starter: String.raw`import numpy as np


def forward_diff(f, x, h):
    """Forward difference approximation to f'(x)."""
    raise NotImplementedError


def central_diff(f, x, h):
    """Central difference approximation to f'(x)."""
    raise NotImplementedError


def best_h(diff, f, fprime, x):
    """Return the h in np.logspace(-16, 0, 161) that minimises |diff(f, x, h) - fprime(x)|."""
    raise NotImplementedError


# Try it once the functions work:
# print(best_h(forward_diff, np.exp, np.exp, 1.0))
# print(best_h(central_diff, np.exp, np.exp, 1.0))
`,
  tests: String.raw`import numpy as np

check_close("forward difference formula", lambda: forward_diff(np.exp, 1.0, 1e-5),
            (np.exp(1.0 + 1e-5) - np.exp(1.0)) / 1e-5, rtol=1e-12)
check_close("central difference formula", lambda: central_diff(np.exp, 1.0, 1e-5),
            (np.exp(1.0 + 1e-5) - np.exp(1.0 - 1e-5)) / 2e-5, rtol=1e-12)
check_close("central difference is accurate at h = 1e-5", lambda: central_diff(np.exp, 1.0, 1e-5), np.e, rtol=1e-9)


def _fwd():
    h = best_h(forward_diff, np.exp, np.exp, 1.0)
    return 1e-9 <= h <= 1e-7, f"best h = {h:.1e} (expect about 1e-8)"


def _cen():
    h = best_h(central_diff, np.exp, np.exp, 1.0)
    return 1e-6 <= h <= 1e-4, f"best h = {h:.1e} (expect about 5e-6)"


check_true("best step for the forward difference", _fwd)
check_true("best step for the central difference", _cen)
`,
  hints: [
      String.raw`<p>The scan is just a loop (or a list comprehension) over the grid of $h$ values, computing the absolute error each time and taking <code>np.argmin</code>.</p>`,
      String.raw`<p>Expect a V-shaped error curve on log axes: truncation error dominates on the right (large $h$), round-off error on the left (tiny $h$). The minimum sits where the two are equal.</p>`,
    ],
  approach: String.raw`<p>Write the two difference formulas directly, then loop over the grid of step sizes, store the errors, and return the $h$ at the smallest error. Balance the estimates: forward has truncation $\sim h f''/2$ and round-off $\sim \epsilon |f|/h$, which are equal near $h \sim \sqrt{\epsilon}$.</p>`,
  steps: [
      { title: "The two formulas", body: String.raw`<pre><code>def forward_diff(f, x, h):
    return (f(x + h) - f(x)) / h

def central_diff(f, x, h):
    return (f(x + h) - f(x - h)) / (2 * h)</code></pre>` },
      { title: "Scan for the best step", body: String.raw`<pre><code>def best_h(diff, f, fprime, x):
    hs = np.logspace(-16, 0, 161)
    errors = np.array([abs(diff(f, x, h) - fprime(x)) for h in hs])
    return hs[np.argmin(errors)]</code></pre>` },
      { title: "Interpretation", body: String.raw`<p>Forward difference: truncation error $\propto h$, round-off $\propto \epsilon/h$, so the optimum is near $h \sim \sqrt\epsilon \approx 10^{-8}$ with a smallest error of about $10^{-8}$. Central difference: truncation $\propto h^2$, so the optimum is near $h \sim \epsilon^{1/3} \approx 6\times10^{-6}$, with a smallest error of about $10^{-11}$ to $10^{-12}$. The central formula is far more accurate for the same cost, but you can never get arbitrarily close to the exact derivative by shrinking $h$.</p>` },
    ],
  solution: String.raw`import numpy as np


def forward_diff(f, x, h):
    """Forward difference approximation to f'(x)."""
    return (f(x + h) - f(x)) / h


def central_diff(f, x, h):
    """Central difference approximation to f'(x)."""
    return (f(x + h) - f(x - h)) / (2 * h)


def best_h(diff, f, fprime, x):
    """Return the h in np.logspace(-16, 0, 161) that minimises |diff(f, x, h) - fprime(x)|."""
    hs = np.logspace(-16, 0, 161)
    errors = np.array([abs(diff(f, x, h) - fprime(x)) for h in hs])
    return hs[np.argmin(errors)]


for name, diff in (("forward", forward_diff), ("central", central_diff)):
    h = best_h(diff, np.exp, np.exp, 1.0)
    err = abs(diff(np.exp, 1.0, h) - np.e)
    print(f"{name:8s} best h = {h:.1e}   smallest error = {err:.1e}")
`,
  output: String.raw`forward  best h = 1.0e-08   smallest error = 6.6e-09
central  best h = 5.0e-06   smallest error = 3.6e-12`,
  answer: String.raw`<p>Forward difference: best $h \approx 10^{-8}$, smallest error $\approx 7\times10^{-9}$. Central difference: best $h \approx 5\times10^{-6}$, smallest error $\approx 4\times10^{-12}$. Both agree with the scalings $\sqrt\epsilon$ and $\epsilon^{1/3}$.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "orb-leapfrog",
  section: "orb",
  level: 2,
  kind: "guided",
  title: "Orbits: Euler versus leapfrog",
  conventions: String.raw`Units with $GM = 1$. A body orbits a fixed point mass at the origin, starting at $\vec r = (1, 0)$ with $\vec v = (0, 0.8)$. This is an ellipse of eccentricity $0.36$ and period about $3.96$.`,
  refs: ["Newman Ch. 8"],
  statement: String.raw`<p>The simplest way to integrate Newtonian gravity is the Euler step, $\vec r \to \vec r + \vec v\,\Delta t$, $\vec v \to \vec v + \vec a\,\Delta t$. It is first order, and over many orbits it systematically pumps energy into the orbit. The <em>leapfrog</em> (kick-drift-kick) scheme costs the same per step but behaves far better.
$$\vec v_{1/2} = \vec v + \tfrac12\Delta t\,\vec a(\vec r),\qquad \vec r' = \vec r + \Delta t\,\vec v_{1/2},\qquad \vec v' = \vec v_{1/2} + \tfrac12\Delta t\,\vec a(\vec r').$$</p>
<ol type="a">
<li>Complete <code>leapfrog_step(r, v, dt)</code>.</li>
<li>The starter measures the largest relative energy error $|E - E_0|/|E_0|$ over $t = 0$ to $20$ (about five orbits). Compare Euler and leapfrog, and see how each scales when you halve $\Delta t$.</li>
<li>Why is the leapfrog energy error bounded instead of growing?</li>
</ol>`,
  starter: String.raw`import numpy as np

# Units with GM = 1. A body orbits a fixed point mass at the origin.


def accel(r):
    """Gravitational acceleration at position r (a 2-vector)."""
    return -r / np.linalg.norm(r) ** 3


def energy(r, v):
    """Specific orbital energy (energy per unit mass)."""
    return 0.5 * v @ v - 1.0 / np.linalg.norm(r)


def euler_step(r, v, dt):
    return r + dt * v, v + dt * accel(r)


def leapfrog_step(r, v, dt):
    """One kick-drift-kick leapfrog step. Return the new (r, v)."""
    # TODO: half kick, full drift, half kick
    raise NotImplementedError


def max_energy_error(step, dt, t_end):
    """Largest relative energy error |E - E0| / |E0| over the integration."""
    r = np.array([1.0, 0.0])
    v = np.array([0.0, 0.8])
    E0 = energy(r, v)
    worst = 0.0
    for _ in range(int(round(t_end / dt))):
        r, v = step(r, v, dt)
        worst = max(worst, abs((energy(r, v) - E0) / E0))
    return worst


for dt in (0.02, 0.01, 0.005):
    e_euler = max_energy_error(euler_step, dt, 20.0)
    e_leap = max_energy_error(leapfrog_step, dt, 20.0)
    print(f"dt = {dt:5.3f}   Euler: {e_euler:.2e}   leapfrog: {e_leap:.2e}")
`,
  tests: String.raw`import numpy as np
from scipy.integrate import solve_ivp

r0 = np.array([1.0, 0.0])
v0 = np.array([0.0, 0.8])


def _reversible():
    r1, v1 = leapfrog_step(r0, v0, 0.01)
    r2, v2 = leapfrog_step(r1, v1, -0.01)
    err = max(np.abs(r2 - r0).max(), np.abs(v2 - v0).max())
    moved = np.abs(r1 - r0).max() > 1e-4
    return (err < 1e-12 and moved), f"round-trip error {err:.1e}, state changed after one step: {moved}"


check_true("a step forward then backward returns to the start", _reversible)


def _trajectory():
    r, v = r0.copy(), v0.copy()
    for _ in range(1000):
        r, v = leapfrog_step(r, v, 0.001)
    ref = solve_ivp(lambda t, y: np.concatenate([y[2:], -y[:2] / np.linalg.norm(y[:2]) ** 3]),
                    [0, 1.0], [1.0, 0.0, 0.0, 0.8], rtol=1e-12, atol=1e-12)
    expected = ref.y[:2, -1]
    err = np.abs(r - expected).max()
    return err < 1e-5, f"position error after t = 1: {err:.1e}"


check_true("follows the true orbit (t = 1, dt = 0.001)", _trajectory)
check_true("energy error below 1e-3 for dt = 0.01 over t = 20",
           lambda: (max_energy_error(leapfrog_step, 0.01, 20.0) < 1e-3,
                    f"{max_energy_error(leapfrog_step, 0.01, 20.0):.2e}"))


def _ratio():
    e1 = max_energy_error(leapfrog_step, 0.02, 20.0)
    e2 = max_energy_error(leapfrog_step, 0.01, 20.0)
    return 3 < e1 / e2 < 5, f"ratio {e1 / e2:.2f} (expect about 4 for a second-order scheme)"


check_true("energy error falls about 4 times when dt is halved", _ratio)
check_true("much better than Euler",
           lambda: (max_energy_error(leapfrog_step, 0.01, 20.0) < 0.01 * max_energy_error(euler_step, 0.01, 20.0),
                    "leapfrog error should be at least 100 times smaller"))
`,
  hints: [
      String.raw`<p>The three sub-steps use the acceleration at two different positions: first at the current <code>r</code>, then at the <em>new</em> position after the drift.</p>`,
      String.raw`<p>Order: <code>v_half = v + 0.5*dt*accel(r)</code>, then <code>r_new = r + dt*v_half</code>, then <code>v_new = v_half + 0.5*dt*accel(r_new)</code>.</p>`,
    ],
  approach: String.raw`<p>Implement the three sub-steps exactly as written. A useful self-check: the scheme is time-reversible, so a step with $+\Delta t$ followed by a step with $-\Delta t$ returns you to the starting state.</p>`,
  steps: [
      { title: "Half kick, drift, half kick", body: String.raw`<pre><code>v_half = v + 0.5 * dt * accel(r)
r_new = r + dt * v_half
v_new = v_half + 0.5 * dt * accel(r_new)
return r_new, v_new</code></pre>` },
      { title: "Reading the table", body: String.raw`<p>Euler's maximum energy error is of order $0.4$ to $0.6$ for these step sizes: over five orbits the orbit has drifted badly, and halving $\Delta t$ helps only slowly. Leapfrog's error is hundreds to thousands of times smaller at the same step size, and it falls like $\Delta t^2$: halving $\Delta t$ reduces it by about $4$.</p>` },
      { title: "Why the error stays bounded", body: String.raw`<p>Leapfrog is a <em>symplectic</em> integrator. It does not conserve the true energy exactly, but it conserves a nearby "shadow" energy exactly, so the true energy oscillates around its initial value instead of drifting. This is why symplectic schemes are standard for long orbital integrations. Euler is not symplectic and its errors accumulate.</p>` },
    ],
  solution: String.raw`import numpy as np

# Units with GM = 1. A body orbits a fixed point mass at the origin.


def accel(r):
    """Gravitational acceleration at position r (a 2-vector)."""
    return -r / np.linalg.norm(r) ** 3


def energy(r, v):
    """Specific orbital energy (energy per unit mass)."""
    return 0.5 * v @ v - 1.0 / np.linalg.norm(r)


def euler_step(r, v, dt):
    return r + dt * v, v + dt * accel(r)


def leapfrog_step(r, v, dt):
    """One kick-drift-kick leapfrog step. Return the new (r, v)."""
    v_half = v + 0.5 * dt * accel(r)
    r_new = r + dt * v_half
    v_new = v_half + 0.5 * dt * accel(r_new)
    return r_new, v_new


def max_energy_error(step, dt, t_end):
    """Largest relative energy error |E - E0| / |E0| over the integration."""
    r = np.array([1.0, 0.0])
    v = np.array([0.0, 0.8])
    E0 = energy(r, v)
    worst = 0.0
    for _ in range(int(round(t_end / dt))):
        r, v = step(r, v, dt)
        worst = max(worst, abs((energy(r, v) - E0) / E0))
    return worst


for dt in (0.02, 0.01, 0.005):
    e_euler = max_energy_error(euler_step, dt, 20.0)
    e_leap = max_energy_error(leapfrog_step, dt, 20.0)
    print(f"dt = {dt:5.3f}   Euler: {e_euler:.2e}   leapfrog: {e_leap:.2e}")
`,
  output: String.raw`dt = 0.020   Euler: 5.70e-01   leapfrog: 8.50e-04
dt = 0.010   Euler: 4.89e-01   leapfrog: 2.13e-04
dt = 0.005   Euler: 3.64e-01   leapfrog: 5.33e-05`,
  answer: String.raw`<p>Euler's worst-case energy error is $0.36$ to $0.57$, so the orbit is badly wrong after five orbits. Leapfrog's is $8.5\times10^{-4}$, $2.1\times10^{-4}$ and $5.3\times10^{-5}$: hundreds to thousands of times smaller, falling by a factor of about $4$ per halving of $\Delta t$ ($\Delta t^2$ scaling), and bounded rather than drifting.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "orb-precession",
  section: "orb",
  level: 3,
  kind: "open",
  title: "Perihelion precession by numerical integration",
  conventions: String.raw`Dimensionless form: with $\ell = h^2/(GM)$, $\epsilon = GM/(c^2\ell)$ and $\tilde u = \ell/r$, the Schwarzschild orbit equation becomes $\tilde u'' + \tilde u = 1 + 3\epsilon\,\tilde u^2$ ($' = d/d\phi$).`,
  refs: ["Schutz Ch. 11", "Carroll Ch. 7", "Newman Ch. 8"],
  statement: String.raw`<p>In the GR section the perihelion advance came from perturbation theory, $\Delta\phi \approx 6\pi\epsilon$ per orbit to first order in $\epsilon$. Here you check it numerically.</p>
<p>Write <code>perihelion_advance(eps, e)</code> that starts at perihelion, $\tilde u(0) = 1 + e$ with $\tilde u'(0) = 0$, integrates the equation above with <code>scipy.integrate.solve_ivp</code>, and returns the angle advanced per orbit beyond $2\pi$, i.e. $\phi_{\rm next\ perihelion} - 2\pi$, in radians.</p>
<p>Perihelia are maxima of $\tilde u$, so look for the zeros of $\tilde u'$ where it passes from positive to negative (an <em>event</em> in <code>solve_ivp</code>). Be careful: the starting point itself is a perihelion.</p>
<ol type="a">
<li>Verify that for $\epsilon = 0$ there is no advance.</li>
<li>Compare with $6\pi\epsilon$ for $\epsilon = 0.004, 0.002, 0.001$. How does the ratio behave as $\epsilon \to 0$?</li>
<li>Does the answer depend on the eccentricity at first order?</li>
</ol>
<p>This is open-ended: only the function name is given.</p>`,
  starter: String.raw`import numpy as np
from scipy.integrate import solve_ivp


def perihelion_advance(eps, e):
    """Perihelion advance per orbit (radians) for the dimensionless equation
    u'' + u = 1 + 3 * eps * u**2, starting at perihelion u = 1 + e, u' = 0."""
    raise NotImplementedError


# Try it once it works:
# for eps in (0.004, 0.002, 0.001):
#     print(eps, perihelion_advance(eps, 0.5), 6 * np.pi * eps)
`,
  tests: String.raw`import numpy as np

check_close("no advance in the Newtonian limit (eps = 0)", lambda: perihelion_advance(0.0, 0.5), 0.0, atol=1e-6)


def _formula():
    adv = perihelion_advance(0.002, 0.5)
    ratio = adv / (6 * np.pi * 0.002)
    return abs(ratio - 1) < 0.05, f"advance {adv:.6f} rad, ratio to 6*pi*eps = {ratio:.4f}"


def _other_e():
    adv = perihelion_advance(0.002, 0.2)
    ratio = adv / (6 * np.pi * 0.002)
    return abs(ratio - 1) < 0.05, f"advance {adv:.6f} rad, ratio to 6*pi*eps = {ratio:.4f}"


def _scaling():
    r = perihelion_advance(0.004, 0.5) / perihelion_advance(0.002, 0.5)
    return 1.9 < r < 2.15, f"advance(0.004) / advance(0.002) = {r:.3f} (expect about 2)"


check_true("agrees with 6*pi*eps within 5% (eps = 0.002, e = 0.5)", _formula)
check_true("also for a less eccentric orbit (e = 0.2)", _other_e)
check_true("advance is roughly proportional to eps", _scaling)
`,
  hints: [
      String.raw`<p>Write the second-order equation as the first-order system $y = (\tilde u, \tilde u')$: $y_0' = y_1$, $y_1' = 1 - y_0 + 3\epsilon y_0^2$. Define an event function returning $y_1$ with <code>event.direction = -1</code>.</p>`,
      String.raw`<p>Integrate over a bit more than one orbit (for example $[0, 4\pi]$ is plenty), use tight tolerances (<code>rtol=1e-11, atol=1e-13</code>), and discard the event at $\phi \approx 0$ by keeping only events with $\phi \gt 1$. The first remaining event is the next perihelion.</p>`,
    ],
  approach: String.raw`<p>Integrate the first-order system with an event on $\tilde u'$ crossing zero from above, take the first event after the start, and subtract $2\pi$. In the Newtonian limit the next perihelion is exactly at $2\pi$, which makes a clean first check.</p>`,
  steps: [
      { title: "The ODE and the event", body: String.raw`<pre><code>def rhs(phi, y):
    return [y[1], 1 - y[0] + 3 * eps * y[0] ** 2]

def perihelion(phi, y):
    return y[1]
perihelion.direction = -1</code></pre>` },
      { title: "Integrate and pick the second perihelion", body: String.raw`<pre><code>sol = solve_ivp(rhs, [0, 4 * np.pi], [1 + e, 0.0], events=perihelion,
                rtol=1e-11, atol=1e-13)
phis = sol.t_events[0]
phis = phis[phis &gt; 1.0]      # drop the starting perihelion
return phis[0] - 2 * np.pi</code></pre>` },
      { title: "Reading the results", body: String.raw`<p>The ratio to $6\pi\epsilon$ approaches $1$ as $\epsilon \to 0$, with a correction that is itself proportional to $\epsilon$ (a few per cent at $\epsilon = 0.002$): the formula $6\pi\epsilon$ is only the first term of a series in $\epsilon$. At first order the advance does not depend on $e$; the dependence enters through $\epsilon = GM/(c^2\ell)$ with $\ell = a(1 - e^2)$ and at higher order in $\epsilon$.</p>` },
    ],
  solution: String.raw`import numpy as np
from scipy.integrate import solve_ivp


def perihelion_advance(eps, e):
    """Perihelion advance per orbit (radians) for the dimensionless equation
    u'' + u = 1 + 3 * eps * u**2, starting at perihelion u = 1 + e, u' = 0."""

    def rhs(phi, y):
        return [y[1], 1 - y[0] + 3 * eps * y[0] ** 2]

    def perihelion(phi, y):
        return y[1]

    perihelion.direction = -1
    sol = solve_ivp(rhs, [0, 4 * np.pi], [1 + e, 0.0], events=perihelion,
                    rtol=1e-11, atol=1e-13)
    phis = sol.t_events[0]
    phis = phis[phis > 1.0]
    return phis[0] - 2 * np.pi


for eps in (0.004, 0.002, 0.001):
    adv = perihelion_advance(eps, 0.5)
    print(f"eps = {eps:.3f}   advance = {adv:.6f} rad   6*pi*eps = {6 * np.pi * eps:.6f}   ratio = {adv / (6 * np.pi * eps):.4f}")
`,
  output: String.raw`eps = 0.004   advance = 0.077840 rad   6*pi*eps = 0.075398   ratio = 1.0324
eps = 0.002   advance = 0.038299 rad   6*pi*eps = 0.037699   ratio = 1.0159
eps = 0.001   advance = 0.018998 rad   6*pi*eps = 0.018850   ratio = 1.0079`,
  answer: String.raw`<p>The numerical advance is within about $3\%$ of $6\pi\epsilon$ at $\epsilon = 0.004$ and within about $1\%$ at $\epsilon = 0.001$; the ratio tends to $1$ linearly in $\epsilon$. For $\epsilon = 0$ the advance is zero (to integration accuracy).</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "orb-deflection",
  section: "orb",
  level: 3,
  kind: "guided",
  title: "Light deflection by numerical integration",
  conventions: String.raw`Geometric units $G = c = 1$, so lengths are in units of $GM/c^2$ (take $M = 1$). Null geodesics in Schwarzschild obey $u'' + u = 3Mu^2$ with $u = 1/r$ and $' = d/d\phi$.`,
  refs: ["Carroll Ch. 7", "Schutz Ch. 11", "Newman Ch. 8"],
  statement: String.raw`<p>In the GR section the first-order deflection angle for a light ray with impact parameter $b$ came out as $\delta = 4M/b$. You can integrate the exact orbit equation and see how good that is.</p>
<p>A ray comes in from infinity ($u = 0$) at $\phi = 0$ with $u'(0) = 1/b$. It moves in, turns around, and leaves again where $u$ returns to zero at some $\phi_{\rm end}$. A straight line would have $\phi_{\rm end} = \pi$, so the deflection is $\phi_{\rm end} - \pi$.</p>
<ol type="a">
<li>Complete <code>rhs</code> and <code>deflection(b)</code> using <code>solve_ivp</code> with a terminal event.</li>
<li>Compare with $4M/b$ for $b = 50, 100, 200$. How does the relative difference change with $b$?</li>
<li>The next term in the expansion is $\frac{15\pi}{4}(M/b)^2$. Does adding it improve the agreement?</li>
</ol>`,
  starter: String.raw`import numpy as np
from scipy.integrate import solve_ivp

M = 1.0   # geometric units: lengths are in units of GM/c^2


def rhs(phi, y):
    """y = [u, du/dphi] with u = 1/r.  Null geodesic: u'' + u = 3 M u^2."""
    u, du = y
    # TODO: return [du/dphi, d2u/dphi2]
    raise NotImplementedError


def hits_infinity(phi, y):
    return y[0]          # u = 0 means r -> infinity


hits_infinity.terminal = True    # stop the integration there
hits_infinity.direction = -1     # only when u is decreasing


def deflection(b):
    """Deflection angle (radians) for impact parameter b (in units of GM/c^2)."""
    # TODO: integrate from phi = 0 with y = [0, 1/b] until the event, then
    # return the angle at the event minus pi
    raise NotImplementedError


for b in (50.0, 100.0, 200.0):
    d = deflection(b)
    print(f"b = {b:6.1f}   deflection = {d:.6f} rad   4M/b = {4 * M / b:.6f}")
`,
  tests: String.raw`import numpy as np

check_close("deflection for b = 100 is close to 4M/b (5%)", lambda: deflection(100.0), 4.0 / 100.0, rtol=0.05)
check_close("second-order formula agrees to 0.5% at b = 100",
            lambda: deflection(100.0), 4.0 / 100.0 + 15 * np.pi / 4 / 100.0 ** 2, rtol=0.005)


def _scaling():
    r = deflection(100.0) / deflection(200.0)
    return 1.9 < r < 2.1, f"deflection(100) / deflection(200) = {r:.3f} (expect slightly above 2)"


check_true("deflection scales roughly as 1/b", _scaling)
check_true("returns a plain positive number", lambda: float(deflection(100.0)) > 0)
`,
  hints: [
      String.raw`<p>The second component of the derivative is $u'' = -u + 3Mu^2$.</p>`,
      String.raw`<p>Integrate over <code>[0, 2*np.pi]</code> with <code>events=hits_infinity</code> and tight tolerances (<code>rtol=1e-11, atol=1e-14</code>). The event time is stored in <code>sol.t_events[0][0]</code>. Because the event only triggers when $u$ is decreasing, the starting point at $u = 0$ is not mistaken for the end.</p>`,
    ],
  approach: String.raw`<p>Return the derivative vector, run <code>solve_ivp</code> from $\phi = 0$ with initial condition $[0, 1/b]$, read off $\phi_{\rm end}$ from the terminal event, and subtract $\pi$.</p>`,
  steps: [
      { title: "Right-hand side", body: String.raw`<pre><code>u, du = y
return [du, -u + 3 * M * u ** 2]</code></pre>` },
      { title: "Integrate until the ray leaves", body: String.raw`<pre><code>sol = solve_ivp(rhs, [0, 2 * np.pi], [0.0, 1.0 / b], events=hits_infinity,
                rtol=1e-11, atol=1e-14)
phi_end = sol.t_events[0][0]
return phi_end - np.pi</code></pre>` },
      { title: "Comparing with the expansion", body: String.raw`<p>The first-order result $4M/b$ is off by about $6\%$ at $b = 50M$, $3\%$ at $100M$ and $1.5\%$ at $200M$: the relative error is proportional to $M/b$, which is the size of the next term. Adding $\frac{15\pi}{4}(M/b)^2$ brings the agreement to roughly $0.1\%$ at $b = 100M$. For a ray grazing the Sun, $b = R_\odot \approx 4.7\times10^5\,GM_\odot/c^2$, so the correction to the first-order formula is of order $10^{-5}$ and the first-order result is excellent there.</p>` },
    ],
  solution: String.raw`import numpy as np
from scipy.integrate import solve_ivp

M = 1.0   # geometric units: lengths are in units of GM/c^2


def rhs(phi, y):
    """y = [u, du/dphi] with u = 1/r.  Null geodesic: u'' + u = 3 M u^2."""
    u, du = y
    return [du, -u + 3 * M * u ** 2]


def hits_infinity(phi, y):
    return y[0]          # u = 0 means r -> infinity


hits_infinity.terminal = True    # stop the integration there
hits_infinity.direction = -1     # only when u is decreasing


def deflection(b):
    """Deflection angle (radians) for impact parameter b (in units of GM/c^2)."""
    sol = solve_ivp(rhs, [0, 2 * np.pi], [0.0, 1.0 / b], events=hits_infinity,
                    rtol=1e-11, atol=1e-14)
    phi_end = sol.t_events[0][0]
    return phi_end - np.pi


for b in (50.0, 100.0, 200.0):
    d = deflection(b)
    print(f"b = {b:6.1f}   deflection = {d:.6f} rad   4M/b = {4 * M / b:.6f}")
`,
  output: String.raw`b =   50.0   deflection = 0.085083 rad   4M/b = 0.080000
b =  100.0   deflection = 0.041223 rad   4M/b = 0.040000
b =  200.0   deflection = 0.020300 rad   4M/b = 0.020000`,
  answer: String.raw`<p>The numerical deflection exceeds $4M/b$ by $6.4\%$, $3.1\%$ and $1.5\%$ at $b = 50, 100, 200$ (in units of $M$). Including the second-order term $\frac{15\pi}{4}(M/b)^2$ reduces the discrepancy to about $0.4\%$, $0.1\%$ and $0.03\%$.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "cos-age",
  section: "cos",
  level: 2,
  kind: "guided",
  title: "The age of the universe",
  conventions: String.raw`Flat $\Lambda$CDM, radiation neglected: $E(a) = \sqrt{\Omega_m a^{-3} + \Omega_\Lambda}$ with $\Omega_\Lambda = 1 - \Omega_m$. $H_0$ in km s$^{-1}$ Mpc$^{-1}$, ages in Gyr.`,
  refs: ["Newman Ch. 5", "D. W. Hogg, \"Distance measures in cosmology\", arXiv:astro-ph/9905116"],
  statement: String.raw`<p>The age of a flat universe containing matter and a cosmological constant is
$$t_0 = \int_0^{t_0} dt = \frac{1}{H_0}\int_0^1 \frac{da}{a\,E(a)}, \qquad E(a) = \sqrt{\Omega_m a^{-3} + \Omega_\Lambda}.$$</p>
<ol type="a">
<li>Complete <code>age_gyr(H0, Om)</code> using <code>scipy.integrate.quad</code>. The Hubble time $1/H_0$ in Gyr is provided by <code>hubble_time_gyr</code>.</li>
<li>Check it against two exact results: Einstein - de Sitter ($\Omega_m = 1$) has $t_0 = \tfrac23/H_0$, and in general $t_0 = \dfrac{2}{3H_0\sqrt{\Omega_\Lambda}}\sinh^{-1}\!\sqrt{\Omega_\Lambda/\Omega_m}$.</li>
<li>The starter also prints the age for $H_0 = 67.4$ and $73.0$ km s$^{-1}$ Mpc$^{-1}$, roughly the two sides of the Hubble tension. How much does the age change?</li>
</ol>`,
  starter: String.raw`import numpy as np
from scipy.integrate import quad

MPC_KM = 3.0856775814913673e19   # kilometres in one megaparsec
GYR_S = 3.15576e16               # seconds in one gigayear (Julian years)


def hubble_time_gyr(H0):
    """1/H0 in Gyr, for H0 in km/s/Mpc."""
    return MPC_KM / H0 / GYR_S


def age_gyr(H0, Om):
    """Age of a flat LCDM universe in Gyr (radiation neglected)."""
    OL = 1.0 - Om
    # TODO: integrate 1 / (a E(a)) from a = 0 to 1 with quad, then multiply
    # by the Hubble time. Take care of the a -> 0 end of the integrand.
    raise NotImplementedError


cases = [("H0 = 70,   Om = 0.3  ", 70.0, 0.3),
         ("H0 = 70,   Om = 1.0  ", 70.0, 1.0),
         ("H0 = 67.4, Om = 0.315", 67.4, 0.315),
         ("H0 = 73.0, Om = 0.3  ", 73.0, 0.3)]
for label, H0, Om in cases:
    print(f"{label}   age = {age_gyr(H0, Om):.3f} Gyr")
`,
  tests: String.raw`import numpy as np

check_close("Einstein - de Sitter: t0 = (2/3)/H0", lambda: age_gyr(70.0, 1.0), 2.0 / 3.0 * hubble_time_gyr(70.0), rtol=1e-8)


def _closed_form(H0, Om):
    OL = 1 - Om
    return 2 / (3 * np.sqrt(OL)) * np.arcsinh(np.sqrt(OL / Om)) * hubble_time_gyr(H0)


check_close("matches the closed form (H0 = 70, Om = 0.3)", lambda: age_gyr(70.0, 0.3), _closed_form(70.0, 0.3), rtol=1e-8)
check_close("matches the closed form (H0 = 67.4, Om = 0.315)", lambda: age_gyr(67.4, 0.315), _closed_form(67.4, 0.315), rtol=1e-8)
check_true("age is proportional to 1/H0",
           lambda: (abs(age_gyr(35.0, 0.3) / age_gyr(70.0, 0.3) - 2) < 1e-8, "halving H0 should double the age"))
`,
  hints: [
      String.raw`<p>Written naively, $1/(aE(a))$ looks singular at $a = 0$. Simplify: $\dfrac{1}{a\,E(a)} = \dfrac{\sqrt a}{\sqrt{\Omega_m + \Omega_\Lambda a^3}}$, which is perfectly well behaved on $[0, 1]$.</p>`,
      String.raw`<p><code>quad</code> returns a pair <code>(value, error_estimate)</code>. Take the first element and multiply by <code>hubble_time_gyr(H0)</code>.</p>`,
    ],
  approach: String.raw`<p>Rewrite the integrand in the regular form, integrate over $a \in [0, 1]$ with <code>quad</code>, and scale by the Hubble time. Then confirm the two limits against the exact formulas.</p>`,
  steps: [
      { title: "A regular integrand", body: String.raw`<p>$$\frac{1}{a\sqrt{\Omega_m a^{-3} + \Omega_\Lambda}} = \frac{a^{3/2}}{a\sqrt{\Omega_m + \Omega_\Lambda a^3}} = \frac{\sqrt a}{\sqrt{\Omega_m + \Omega_\Lambda a^3}}.$$</p>` },
      { title: "Integrate", body: String.raw`<pre><code>value, _ = quad(lambda a: np.sqrt(a) / np.sqrt(Om + OL * a ** 3), 0.0, 1.0)
return value * hubble_time_gyr(H0)</code></pre>` },
      { title: "What the numbers say", body: String.raw`<p>For $H_0 = 70$, $\Omega_m = 0.3$ you should get about $13.47$ Gyr, matching the closed form. Einstein - de Sitter gives $9.31$ Gyr, too young compared with the oldest stars, which was an early argument for a cosmological constant. The two parameter sets $(67.4, 0.315)$ and $(73.0, 0.3)$ differ in age by about $0.9$ Gyr ($\approx 6\%$). At fixed $\Omega_m$ the age scales as $1/H_0$, which alone would give $\approx 8\%$ between these two $H_0$ values; the slightly higher $\Omega_m$ in the first case makes that universe younger and narrows the gap.</p>` },
    ],
  solution: String.raw`import numpy as np
from scipy.integrate import quad

MPC_KM = 3.0856775814913673e19   # kilometres in one megaparsec
GYR_S = 3.15576e16               # seconds in one gigayear (Julian years)


def hubble_time_gyr(H0):
    """1/H0 in Gyr, for H0 in km/s/Mpc."""
    return MPC_KM / H0 / GYR_S


def age_gyr(H0, Om):
    """Age of a flat LCDM universe in Gyr (radiation neglected)."""
    OL = 1.0 - Om
    value, _ = quad(lambda a: np.sqrt(a) / np.sqrt(Om + OL * a ** 3), 0.0, 1.0)
    return value * hubble_time_gyr(H0)


cases = [("H0 = 70,   Om = 0.3  ", 70.0, 0.3),
         ("H0 = 70,   Om = 1.0  ", 70.0, 1.0),
         ("H0 = 67.4, Om = 0.315", 67.4, 0.315),
         ("H0 = 73.0, Om = 0.3  ", 73.0, 0.3)]
for label, H0, Om in cases:
    print(f"{label}   age = {age_gyr(H0, Om):.3f} Gyr")
`,
  output: String.raw`H0 = 70,   Om = 0.3     age = 13.467 Gyr
H0 = 70,   Om = 1.0     age = 9.312 Gyr
H0 = 67.4, Om = 0.315   age = 13.796 Gyr
H0 = 73.0, Om = 0.3     age = 12.914 Gyr`,
  answer: String.raw`<p>$t_0 \approx 13.47$ Gyr for $(H_0, \Omega_m) = (70, 0.3)$ and $9.31$ Gyr for Einstein - de Sitter. The parameter sets $(67.4, 0.315)$ and $(73.0, 0.3)$ give $13.80$ and $12.91$ Gyr, a difference of about $0.9$ Gyr ($\approx 6\%$).</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "cos-distance",
  section: "cos",
  level: 2,
  kind: "guided",
  title: "Luminosity distance and distance modulus",
  conventions: String.raw`Flat $\Lambda$CDM, $E(z) = \sqrt{\Omega_m(1+z)^3 + 1 - \Omega_m}$. Distances in Mpc, $c = 299\,792.458$ km s$^{-1}$.`,
  refs: ["D. W. Hogg, \"Distance measures in cosmology\", arXiv:astro-ph/9905116", "Newman Ch. 5"],
  statement: String.raw`<p>For a flat universe the luminosity distance to redshift $z$ is
$$d_L(z) = (1 + z)\,\frac{c}{H_0}\int_0^z \frac{dz'}{E(z')},$$
and supernova cosmology works with the distance modulus
$$\mu(z) = 5\log_{10}\!\left(\frac{d_L}{10\ \text{pc}}\right).$$</p>
<ol type="a">
<li>Complete <code>luminosity_distance</code> (in Mpc) and <code>distance_modulus</code>.</li>
<li>For Einstein - de Sitter the integral can be done exactly, $d_L = \dfrac{2c}{H_0}(1+z)\left(1 - \dfrac{1}{\sqrt{1+z}}\right)$. Use it to check your code.</li>
<li>Be careful with units: $d_L$ is in Mpc, but $\mu$ needs it in parsecs.</li>
</ol>`,
  starter: String.raw`import numpy as np
from scipy.integrate import quad

C_KMS = 299792.458   # speed of light in km/s


def E(z, Om):
    """Dimensionless Hubble rate H(z)/H0 for flat LCDM."""
    return np.sqrt(Om * (1 + z) ** 3 + (1 - Om))


def luminosity_distance(z, H0, Om):
    """Luminosity distance in Mpc (H0 in km/s/Mpc)."""
    # TODO: (1 + z) * (c / H0) * integral from 0 to z of dz' / E(z')
    raise NotImplementedError


def distance_modulus(z, H0, Om):
    """mu = 5 log10(d_L / 10 pc)."""
    # TODO: convert d_L from Mpc to pc before taking the logarithm
    raise NotImplementedError


for z in (0.1, 0.5, 1.0):
    dl = luminosity_distance(z, 70.0, 0.3)
    mu = distance_modulus(z, 70.0, 0.3)
    print(f"z = {z:3.1f}   d_L = {dl:8.2f} Mpc   mu = {mu:.4f}")
`,
  tests: String.raw`import numpy as np

c = 299792.458


def _eds(z, H0):
    return 2 * c / H0 * (1 + z) * (1 - 1 / np.sqrt(1 + z))


check_close("Einstein - de Sitter, z = 1", lambda: luminosity_distance(1.0, 70.0, 1.0), _eds(1.0, 70.0), rtol=1e-9)
check_close("Einstein - de Sitter, z = 2.5, H0 = 67", lambda: luminosity_distance(2.5, 67.0, 1.0), _eds(2.5, 67.0), rtol=1e-9)


def _reference_dl(z, H0, Om):
    x = np.linspace(0.0, z, 200001)
    f = 1 / np.sqrt(Om * (1 + x) ** 3 + 1 - Om)
    integral = np.sum((f[1:] + f[:-1]) / 2 * np.diff(x))
    return (1 + z) * c / H0 * integral


check_close("LCDM d_L at z = 0.5 (independent trapezoid reference)",
            lambda: luminosity_distance(0.5, 70.0, 0.3), _reference_dl(0.5, 70.0, 0.3), rtol=1e-7)
check_close("distance modulus at z = 0.5",
            lambda: distance_modulus(0.5, 70.0, 0.3), 5 * np.log10(_reference_dl(0.5, 70.0, 0.3) * 1e5), rtol=1e-8)
check_close("zero distance at z = 0", lambda: luminosity_distance(0.0, 70.0, 0.3), 0.0, atol=1e-12)
`,
  hints: [
      String.raw`<p>The integral is <code>quad(lambda x: 1 / E(x, Om), 0, z)[0]</code>. Multiply by $c/H_0$ (this gives Mpc, because $c$ is in km/s and $H_0$ in km/s/Mpc) and by $1 + z$.</p>`,
      String.raw`<p>$10$ pc $= 10^{-5}$ Mpc, so $d_L/(10\ \text{pc}) = d_L[\text{Mpc}] \times 10^{5}$.</p>`,
    ],
  approach: String.raw`<p>Do the line-of-sight integral numerically with <code>quad</code>, scale it to get $d_L$ in Mpc, then take $5\log_{10}$ of $d_L$ expressed in units of $10$ pc.</p>`,
  steps: [
      { title: "Luminosity distance", body: String.raw`<pre><code>integral, _ = quad(lambda x: 1.0 / E(x, Om), 0.0, z)
return (1 + z) * C_KMS / H0 * integral</code></pre>` },
      { title: "Distance modulus", body: String.raw`<pre><code>dl_mpc = luminosity_distance(z, H0, Om)
return 5.0 * np.log10(dl_mpc * 1e5)      # d_L in units of 10 pc</code></pre>` },
      { title: "Checking", body: String.raw`<p>For $H_0 = 70$ and $\Omega_m = 1$ at $z = 1$ the closed form gives $d_L \approx 5017.55$ Mpc. For the $\Lambda$CDM case $(70, 0.3)$ at $z = 0.5$ you should find $d_L \approx 2832.9$ Mpc and $\mu \approx 42.26$.</p>` },
    ],
  solution: String.raw`import numpy as np
from scipy.integrate import quad

C_KMS = 299792.458   # speed of light in km/s


def E(z, Om):
    """Dimensionless Hubble rate H(z)/H0 for flat LCDM."""
    return np.sqrt(Om * (1 + z) ** 3 + (1 - Om))


def luminosity_distance(z, H0, Om):
    """Luminosity distance in Mpc (H0 in km/s/Mpc)."""
    integral, _ = quad(lambda x: 1.0 / E(x, Om), 0.0, z)
    return (1 + z) * C_KMS / H0 * integral


def distance_modulus(z, H0, Om):
    """mu = 5 log10(d_L / 10 pc)."""
    dl_mpc = luminosity_distance(z, H0, Om)
    return 5.0 * np.log10(dl_mpc * 1e5)


for z in (0.1, 0.5, 1.0):
    dl = luminosity_distance(z, 70.0, 0.3)
    mu = distance_modulus(z, 70.0, 0.3)
    print(f"z = {z:3.1f}   d_L = {dl:8.2f} Mpc   mu = {mu:.4f}")
`,
  output: String.raw`z = 0.1   d_L =   460.30 Mpc   mu = 38.3152
z = 0.5   d_L =  2832.94 Mpc   mu = 42.2612
z = 1.0   d_L =  6607.66 Mpc   mu = 44.1002`,
  answer: String.raw`<p>For $(H_0, \Omega_m) = (70, 0.3)$: $d_L \approx 2832.9$ Mpc and $\mu \approx 42.26$ at $z = 0.5$. The Einstein - de Sitter closed form is reproduced to machine precision.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "cos-sn-fit",
  section: "cos",
  level: 3,
  kind: "open",
  title: "Fitting the matter density to supernova-like data",
  conventions: String.raw`The data are <strong>synthetic</strong>, generated for this exercise from a flat $\Lambda$CDM model. $H_0 = 70$ km s$^{-1}$ Mpc$^{-1}$ is held fixed and the absolute magnitude is assumed known, so $\Omega_m$ is the only free parameter.`,
  refs: ["D. W. Hogg, \"Distance measures in cosmology\", arXiv:astro-ph/9905116", "SciPy documentation: scipy.optimize.curve_fit"],
  statement: String.raw`<p>The starter holds 30 synthetic distance moduli $\mu_i$ at redshifts $z_i$, each with Gaussian error $\sigma = 0.15$ mag, and a function <code>distance_modulus(z, Om)</code> for the model. Find the value of $\Omega_m$ that minimises
$$\chi^2(\Omega_m) = \sum_i \frac{\left[\mu_i - \mu_{\rm model}(z_i;\Omega_m)\right]^2}{\sigma^2}$$
and its $1\sigma$ uncertainty.</p>
<ol type="a">
<li>Complete <code>fit_omega_m(z, mu, sigma)</code>, returning <code>(best_value, one_sigma_error)</code>. <code>scipy.optimize.curve_fit</code> is the natural tool. Be careful: by default it rescales the error bars, which is not what you want when you already know $\sigma$.</li>
<li>Is the minimum $\chi^2$ reasonable for $29$ degrees of freedom?</li>
<li>If you can, compare with a brute-force scan of $\chi^2$ on a grid of $\Omega_m$ and read off where $\chi^2$ rises by $1$.</li>
</ol>
<p>This is open-ended: only the function signature is given.</p>`,
  starter: String.raw`import numpy as np
from scipy.integrate import quad
from scipy.optimize import curve_fit

C_KMS = 299792.458   # speed of light in km/s
H0 = 70.0            # km/s/Mpc, assumed known exactly

# SYNTHETIC data (not real observations): 30 redshifts and distance moduli
# generated from a flat LCDM model plus Gaussian noise.
z_obs = np.array([
    0.0706, 0.0851, 0.0995, 0.1678, 0.2389, 0.2983,
    0.3217, 0.3575, 0.3594, 0.4375, 0.4567, 0.4812,
    0.4879, 0.5665, 0.6160, 0.6501, 0.7886, 0.8405,
    0.8412, 0.8671, 0.9335, 0.9646, 1.0446, 1.0543,
    1.1158, 1.1202, 1.1735, 1.1878, 1.1926, 1.1929,
])
mu_obs = np.array([
    37.733, 37.838, 38.266, 39.271, 40.341, 40.936,
    41.447, 41.538, 41.401, 41.864, 42.105, 41.836,
    42.108, 42.533, 42.666, 42.851, 43.351, 43.484,
    43.531, 43.992, 43.766, 43.884, 43.952, 44.066,
    44.471, 44.383, 44.673, 44.515, 44.576, 44.746,
])
sigma_mu = 0.15      # magnitudes, the same error bar on every point


def distance_modulus(z, Om):
    """mu(z) for flat LCDM with the assumed H0. z may be an array."""
    z = np.atleast_1d(z)
    mu = np.empty(len(z))
    for i, zi in enumerate(z):
        integral, _ = quad(lambda x: 1 / np.sqrt(Om * (1 + x) ** 3 + 1 - Om), 0, zi)
        dl_mpc = (1 + zi) * C_KMS / H0 * integral
        mu[i] = 5 * np.log10(dl_mpc * 1e5)
    return mu


def fit_omega_m(z, mu, sigma):
    """Fit Omega_m to the data. Return (best_value, one_sigma_error)."""
    raise NotImplementedError


# Try it once it works:
# best, err = fit_omega_m(z_obs, mu_obs, sigma_mu)
# print(f"Omega_m = {best:.3f} +/- {err:.3f}")
`,
  tests: String.raw`import numpy as np
from scipy.optimize import minimize_scalar


def _chi2(Om):
    c = 299792.458
    mu = []
    for zi in z_obs:
        x = np.linspace(0.0, zi, 4001)
        f = 1 / np.sqrt(Om * (1 + x) ** 3 + 1 - Om)
        integral = np.sum((f[1:] + f[:-1]) / 2 * np.diff(x))
        mu.append(5 * np.log10((1 + zi) * c / 70.0 * integral * 1e5))
    return float(np.sum(((mu_obs - np.array(mu)) / sigma_mu) ** 2))


_ref = minimize_scalar(_chi2, bounds=(0.05, 1.0), method="bounded", options={"xatol": 1e-6})
_h = 0.01
_curv = (_chi2(_ref.x + _h) - 2 * _ref.fun + _chi2(_ref.x - _h)) / _h ** 2
_ref_err = float(np.sqrt(2.0 / _curv))

_out = fit_omega_m(z_obs, mu_obs, sigma_mu)
check_true("returns (best, error)", lambda: (len(_out) == 2, "return a pair"))
check_close("best-fit Omega_m agrees with a direct chi-squared minimisation", lambda: float(_out[0]), _ref.x, atol=0.005, rtol=0)
check_close("one-sigma error agrees with the curvature of chi-squared", lambda: float(_out[1]), _ref_err, rtol=0.2)
check_true("error uses the known sigma (absolute_sigma=True)", lambda: (0.015 < float(_out[1]) < 0.06, f"error {float(_out[1]):.4f}"))
`,
  hints: [
      String.raw`<p><code>curve_fit(model, xdata, ydata, p0=[0.5], sigma=..., absolute_sigma=True, bounds=(0.01, 1.0))</code> works with <code>distance_modulus</code> as the model, because its signature is <code>(x, parameter)</code>. The <code>sigma</code> argument must be an array with one entry per data point.</p>`,
      String.raw`<p>The function returns <code>popt, pcov</code>. The one-sigma error on a single parameter is <code>np.sqrt(pcov[0, 0])</code>, but only if <code>absolute_sigma=True</code>.</p>`,
    ],
  approach: String.raw`<p>Call <code>curve_fit</code> with the model, the data, the known error bars and <code>absolute_sigma=True</code>, starting from a reasonable guess. Read the best value from <code>popt</code> and the error from the covariance matrix. Check $\chi^2$ per degree of freedom afterwards.</p>`,
  steps: [
      { title: "Fit", body: String.raw`<pre><code>popt, pcov = curve_fit(distance_modulus, z, mu, p0=[0.5],
                       sigma=np.full(len(z), sigma), absolute_sigma=True,
                       bounds=(0.01, 1.0))
return popt[0], np.sqrt(pcov[0, 0])</code></pre>` },
      { title: "Goodness of fit", body: String.raw`<p>Evaluate $\chi^2$ at the best value. For a good fit with correctly estimated errors, $\chi^2 \approx N - 1 = 29$ with a scatter of about $\sqrt{2\times29} \approx 7.6$.</p>` },
      { title: "Cross-check with a scan", body: String.raw`<p>Scanning $\chi^2$ on a grid of $\Omega_m$ and finding where it rises by $1$ above the minimum gives an interval that matches $\pm$ <code>sqrt(pcov[0, 0])</code> to within the grid spacing, because $\chi^2$ is close to a parabola near its minimum. Note that the best-fit value differs from the value used to generate the data by a fraction of $1\sigma$ to a couple of $\sigma$: that is the effect of the random noise, not a bug.</p>` },
    ],
  solution: String.raw`import numpy as np
from scipy.integrate import quad
from scipy.optimize import curve_fit

C_KMS = 299792.458   # speed of light in km/s
H0 = 70.0            # km/s/Mpc, assumed known exactly

# SYNTHETIC data (not real observations): 30 redshifts and distance moduli
# generated from a flat LCDM model plus Gaussian noise.
z_obs = np.array([
    0.0706, 0.0851, 0.0995, 0.1678, 0.2389, 0.2983,
    0.3217, 0.3575, 0.3594, 0.4375, 0.4567, 0.4812,
    0.4879, 0.5665, 0.6160, 0.6501, 0.7886, 0.8405,
    0.8412, 0.8671, 0.9335, 0.9646, 1.0446, 1.0543,
    1.1158, 1.1202, 1.1735, 1.1878, 1.1926, 1.1929,
])
mu_obs = np.array([
    37.733, 37.838, 38.266, 39.271, 40.341, 40.936,
    41.447, 41.538, 41.401, 41.864, 42.105, 41.836,
    42.108, 42.533, 42.666, 42.851, 43.351, 43.484,
    43.531, 43.992, 43.766, 43.884, 43.952, 44.066,
    44.471, 44.383, 44.673, 44.515, 44.576, 44.746,
])
sigma_mu = 0.15      # magnitudes, the same error bar on every point


def distance_modulus(z, Om):
    """mu(z) for flat LCDM with the assumed H0. z may be an array."""
    z = np.atleast_1d(z)
    mu = np.empty(len(z))
    for i, zi in enumerate(z):
        integral, _ = quad(lambda x: 1 / np.sqrt(Om * (1 + x) ** 3 + 1 - Om), 0, zi)
        dl_mpc = (1 + zi) * C_KMS / H0 * integral
        mu[i] = 5 * np.log10(dl_mpc * 1e5)
    return mu


def fit_omega_m(z, mu, sigma):
    """Fit Omega_m to the data. Return (best_value, one_sigma_error)."""
    popt, pcov = curve_fit(distance_modulus, z, mu, p0=[0.5],
                           sigma=np.full(len(z), sigma), absolute_sigma=True,
                           bounds=(0.01, 1.0))
    return popt[0], np.sqrt(pcov[0, 0])


best, err = fit_omega_m(z_obs, mu_obs, sigma_mu)
chi2 = np.sum(((mu_obs - distance_modulus(z_obs, best)) / sigma_mu) ** 2)
print(f"Omega_m = {best:.3f} +/- {err:.3f}   chi2 = {chi2:.1f} for {len(z_obs) - 1} degrees of freedom")
`,
  output: String.raw`Omega_m = 0.334 +/- 0.029   chi2 = 30.8 for 29 degrees of freedom`,
  answer: String.raw`<p>The best-fit matter density comes out near $\Omega_m \approx 0.33 \pm 0.03$. The data were generated with $\Omega_m = 0.3$, so the recovered value is about $1.2\sigma$ above the truth, which is a perfectly ordinary effect of the noise realisation.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "mc-pi",
  section: "mc",
  level: 1,
  kind: "guided",
  title: "Estimating pi by random sampling",
  conventions: String.raw`Python with NumPy. Use the random generator <code>rng</code> that is passed in (for example <code>rng.random(...)</code>), so results are reproducible.`,
  refs: ["Newman Ch. 10"],
  statement: String.raw`<p>Throw $N$ points uniformly at random into the unit square $[0, 1)^2$. The fraction that land inside the quarter circle $x^2 + y^2 \lt 1$ is $\pi/4$, so $\pi \approx 4\,N_{\rm inside}/N$.</p>
<ol type="a">
<li>Complete <code>estimate_pi(n, rng)</code> without a Python loop.</li>
<li>The starter repeats the experiment for 20 different seeds at three values of $N$ and prints the mean absolute error. How should the error scale with $N$, and does it?</li>
</ol>`,
  starter: String.raw`import numpy as np


def estimate_pi(n, rng):
    """Estimate pi from n random points in the unit square."""
    # TODO: draw n points (x, y), count how many have x^2 + y^2 < 1,
    # and return 4 * (that fraction)
    raise NotImplementedError


for n in (100, 10_000, 1_000_000):
    errors = [abs(estimate_pi(n, np.random.default_rng(seed)) - np.pi) for seed in range(20)]
    print(f"N = {n:>9,d}   mean |error| over 20 runs = {np.mean(errors):.5f}")
`,
  tests: String.raw`import numpy as np

check_close("N = 10^6 is within 0.01 of pi", lambda: estimate_pi(1_000_000, np.random.default_rng(1)), np.pi, atol=0.01, rtol=0)
check_true("uses the generator it is given (reproducible)",
           lambda: (estimate_pi(1000, np.random.default_rng(5)) == estimate_pi(1000, np.random.default_rng(5)),
                    "same seed should give the same answer"))


def _scaling():
    e4 = np.mean([abs(estimate_pi(10_000, np.random.default_rng(s)) - np.pi) for s in range(20)])
    e6 = np.mean([abs(estimate_pi(1_000_000, np.random.default_rng(s)) - np.pi) for s in range(20)])
    r = e4 / e6
    return 4 < r < 30, f"error ratio for 100x more points: {r:.1f} (expect about 10)"


check_true("error falls roughly like N^(-1/2)", _scaling)
`,
  hints: [
      String.raw`<p><code>rng.random((n, 2))</code> gives an $n \times 2$ array of uniform numbers in $[0, 1)$. Square it, sum along <code>axis=1</code>, and compare with $1$.</p>`,
      String.raw`<p>The mean of a boolean array is the fraction of <code>True</code> values, so <code>np.mean(r2 &lt; 1)</code> is the fraction inside.</p>`,
    ],
  approach: String.raw`<p>Draw all the points at once as an array, compute $x^2 + y^2$ for every point, take the fraction below $1$, and multiply by $4$.</p>`,
  steps: [
      { title: "Sample and count", body: String.raw`<pre><code>points = rng.random((n, 2))
inside = (points ** 2).sum(axis=1) &lt; 1.0
return 4.0 * inside.mean()</code></pre>` },
      { title: "Error scaling", body: String.raw`<p>Each point is a Bernoulli trial with success probability $p = \pi/4$, so the estimate has standard deviation $4\sqrt{p(1-p)/N} \approx 1.64/\sqrt N$. The error therefore falls like $N^{-1/2}$: a hundredfold increase in $N$ buys only a tenfold reduction in error. The printed table shows ratios of roughly $10$ between rows (with scatter, because each mean uses only 20 runs).</p>` },
    ],
  solution: String.raw`import numpy as np


def estimate_pi(n, rng):
    """Estimate pi from n random points in the unit square."""
    points = rng.random((n, 2))
    inside = (points ** 2).sum(axis=1) < 1.0
    return 4.0 * inside.mean()


for n in (100, 10_000, 1_000_000):
    errors = [abs(estimate_pi(n, np.random.default_rng(seed)) - np.pi) for seed in range(20)]
    print(f"N = {n:>9,d}   mean |error| over 20 runs = {np.mean(errors):.5f}")
`,
  output: String.raw`N =       100   mean |error| over 20 runs = 0.10584
N =    10,000   mean |error| over 20 runs = 0.01366
N = 1,000,000   mean |error| over 20 runs = 0.00105`,
  answer: String.raw`<p>The mean error falls from about $0.1$ at $N = 100$ to about $0.014$ at $10^4$ and $0.001$ at $10^6$: roughly a factor $10$ per hundredfold increase in $N$, as expected for $N^{-1/2}$ scaling.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "mc-metropolis",
  section: "mc",
  level: 3,
  kind: "guided",
  title: "The Metropolis sampler",
  conventions: String.raw`Target density (unnormalised): a Gaussian with mean $2$ and standard deviation $0.5$, supplied through its logarithm.`,
  refs: ["Newman Ch. 10"],
  statement: String.raw`<p>Random-walk Metropolis draws samples from a density $p(x)$ that you can evaluate only up to a constant. Starting at $x$, propose $x' = x + s\,\xi$ with $\xi \sim N(0, 1)$ and step size $s$. Accept the move with probability $\min\!\left[1,\ p(x')/p(x)\right]$; otherwise stay at $x$ (and record $x$ again).</p>
<ol type="a">
<li>Complete <code>metropolis(log_p, x0, n, step, rng)</code>, working with $\log p$ so nothing overflows. Return the chain and the acceptance rate.</li>
<li>The starter runs it with step sizes $0.1$, $1$ and $10$. Compare the acceptance rates and the recovered mean and standard deviation.</li>
<li>Which step size is best, and why do the other two perform badly even though the acceptance rate for the smallest is very high?</li>
</ol>`,
  starter: String.raw`import numpy as np


def log_p(x):
    """Log of an unnormalised target density: Gaussian, mean 2, sigma 0.5."""
    return -0.5 * ((x - 2.0) / 0.5) ** 2


def metropolis(log_p, x0, n, step, rng):
    """Random-walk Metropolis sampler.

    Returns (samples, acceptance_rate).
    """
    samples = np.empty(n)
    x = x0
    lp = log_p(x)
    accepted = 0
    for i in range(n):
        # TODO: propose x_new = x + step * N(0, 1) and accept it with probability
        # min(1, p(x_new) / p(x)), comparing log(uniform) with log p(x_new) - log p(x)
        samples[i] = x
    return samples, accepted / n


rng = np.random.default_rng(3)
for step in (0.1, 1.0, 10.0):
    chain, acc = metropolis(log_p, 0.0, 50_000, step, rng)
    chain = chain[1000:]          # discard the burn-in
    print(f"step = {step:5.1f}   acceptance = {acc:.3f}   mean = {chain.mean():.3f}   std = {chain.std():.3f}")
`,
  tests: String.raw`import numpy as np


def _run(step, seed=3, n=50_000):
    chain, acc = metropolis(log_p, 0.0, n, step, np.random.default_rng(seed))
    return chain, acc


_chain, _acc = _run(1.0)
_burn = _chain[1000:]
check_true("returns n samples", lambda: (len(_chain) == 50_000, f"got {len(_chain)}"))
check_close("sample mean is about 2", lambda: _burn.mean(), 2.0, atol=0.1, rtol=0)
check_close("sample standard deviation is about 0.5", lambda: _burn.std(), 0.5, atol=0.05, rtol=0)
check_true("acceptance rate for step = 1 is reasonable", lambda: (0.3 < _acc < 0.7, f"acceptance {_acc:.3f}"))
check_true("small steps are accepted more often than large ones",
           lambda: (_run(0.1)[1] > 0.85 and _run(10.0)[1] < 0.15, "expect > 0.85 for step 0.1 and < 0.15 for step 10"))
check_true("repeated samples are recorded when a move is rejected",
           lambda: (len(np.unique(_chain)) < 0.8 * len(_chain), "rejected proposals must repeat the current value"))
`,
  hints: [
      String.raw`<p>Inside the loop: <code>x_new = x + step * rng.normal()</code>, <code>lp_new = log_p(x_new)</code>. Accept if <code>np.log(rng.random()) &lt; lp_new - lp</code>. On acceptance update both <code>x</code> and <code>lp</code> and increment <code>accepted</code>.</p>`,
      String.raw`<p>Record the current <code>x</code> in <code>samples[i]</code> every iteration, whether or not the move was accepted. Leaving out repeated samples biases the result.</p>`,
    ],
  approach: String.raw`<p>Keep the current position and its log-probability. Each iteration propose a Gaussian step, accept with probability $\min(1, e^{\Delta\log p})$ by comparing $\log u$ with $\Delta \log p$, and store the (possibly unchanged) current position.</p>`,
  steps: [
      { title: "The accept / reject step", body: String.raw`<pre><code>x_new = x + step * rng.normal()
lp_new = log_p(x_new)
if np.log(rng.random()) &lt; lp_new - lp:
    x, lp = x_new, lp_new
    accepted += 1
samples[i] = x</code></pre>` },
      { title: "Why the symmetric proposal works", body: String.raw`<p>A Gaussian random-walk proposal is symmetric, $q(x'|x) = q(x|x')$, so the Hastings correction cancels and the acceptance probability is just the ratio $p(x')/p(x)$. The normalisation of $p$ cancels too, which is the whole point of the method.</p>` },
      { title: "Choosing the step size", body: String.raw`<p>With $s = 0.1$ almost every move is accepted ($\approx 94\%$) but each is tiny, so the chain crawls and neighbouring samples are strongly correlated: the mean and width are recovered poorly for a given chain length. With $s = 10$ most proposals land far in the tails and are rejected ($\approx 6\%$ accepted), so the chain sits still for long stretches. Around $s \approx 1$ (acceptance near $50\%$ for this one-dimensional problem) it mixes well and returns the mean $\approx 2$ and standard deviation $\approx 0.5$. A common rule of thumb in many dimensions is to aim for acceptance near $25\%$.</p>` },
    ],
  solution: String.raw`import numpy as np


def log_p(x):
    """Log of an unnormalised target density: Gaussian, mean 2, sigma 0.5."""
    return -0.5 * ((x - 2.0) / 0.5) ** 2


def metropolis(log_p, x0, n, step, rng):
    """Random-walk Metropolis sampler.

    Returns (samples, acceptance_rate).
    """
    samples = np.empty(n)
    x = x0
    lp = log_p(x)
    accepted = 0
    for i in range(n):
        x_new = x + step * rng.normal()
        lp_new = log_p(x_new)
        if np.log(rng.random()) < lp_new - lp:
            x, lp = x_new, lp_new
            accepted += 1
        samples[i] = x
    return samples, accepted / n


rng = np.random.default_rng(3)
for step in (0.1, 1.0, 10.0):
    chain, acc = metropolis(log_p, 0.0, 50_000, step, rng)
    chain = chain[1000:]          # discard the burn-in
    print(f"step = {step:5.1f}   acceptance = {acc:.3f}   mean = {chain.mean():.3f}   std = {chain.std():.3f}")
`,
  output: String.raw`step =   0.1   acceptance = 0.939   mean = 2.021   std = 0.468
step =   1.0   acceptance = 0.498   mean = 2.000   std = 0.493
step =  10.0   acceptance = 0.062   mean = 1.988   std = 0.504`,
  answer: String.raw`<p>Acceptance rates of about $0.94$, $0.50$ and $0.06$ for steps $0.1$, $1$ and $10$. The step $s = 1$ gives mean $\approx 2.00$ and standard deviation $\approx 0.50$, as expected. The other two step sizes either explore too slowly or reject too often.</p>`,
},
/* ------------------------------------------------------------------ */
{
  id: "mc-bootstrap",
  section: "mc",
  level: 2,
  kind: "open",
  title: "Bootstrap error on a sample mean",
  conventions: String.raw`Python with NumPy. Use the generator <code>rng</code> that is passed in.`,
  refs: ["B. Efron and R. Tibshirani, <em>An Introduction to the Bootstrap</em> (Chapman and Hall, 1993)"],
  statement: String.raw`<p>You have one sample of 200 measurements and want the uncertainty on its mean. For the mean there is a textbook answer, $s/\sqrt N$ with $s$ the sample standard deviation (using $N-1$), but for many estimators there is no such formula. The <em>bootstrap</em> works for all of them: resample your data <em>with replacement</em> many times, compute the estimator on each resample, and take the standard deviation of those values.</p>
<ol type="a">
<li>Write <code>bootstrap_error(data, n_boot, rng)</code> returning the bootstrap standard error of the mean.</li>
<li>Check it against $s/\sqrt N$ for the normal sample in the starter, and for a strongly skewed sample (exponential).</li>
<li>How would you change the function to get an error bar on the <em>median</em>, for which no simple formula exists?</li>
</ol>
<p>This is open-ended: only the function name is given.</p>`,
  starter: String.raw`import numpy as np

rng = np.random.default_rng(5)
data = rng.normal(loc=10.0, scale=3.0, size=200)    # one measured sample


def bootstrap_error(data, n_boot, rng):
    """Bootstrap estimate of the standard error of the mean of data."""
    raise NotImplementedError


# Try it once it works:
# print(bootstrap_error(data, 2000, np.random.default_rng(7)))
# print(data.std(ddof=1) / np.sqrt(len(data)))      # the textbook answer
`,
  tests: String.raw`import numpy as np

_data = np.random.default_rng(5).normal(10.0, 3.0, 200)
_copy = _data.copy()
_b = bootstrap_error(_data, 2000, np.random.default_rng(7))
_theory = _data.std(ddof=1) / np.sqrt(len(_data))
check_close("agrees with s/sqrt(N) for normal data (10%)", lambda: _b, _theory, rtol=0.10)
check_true("does not modify the data", lambda: (np.array_equal(_data, _copy), "the input array must be left unchanged"))

_skew = np.random.default_rng(11).exponential(2.0, 300)
check_close("agrees with s/sqrt(N) for skewed data (15%)",
            lambda: bootstrap_error(_skew, 3000, np.random.default_rng(2)),
            _skew.std(ddof=1) / np.sqrt(len(_skew)), rtol=0.15)
check_true("error shrinks with more data",
           lambda: (bootstrap_error(np.random.default_rng(1).normal(0, 1, 800), 1000, np.random.default_rng(1))
                    < bootstrap_error(np.random.default_rng(1).normal(0, 1, 100), 1000, np.random.default_rng(1)),
                    "800 points should give a smaller error than 100"))
`,
  hints: [
      String.raw`<p>A bootstrap resample is <code>rng.choice(data, size=len(data), replace=True)</code>. You need <code>n_boot</code> of them, and the mean of each.</p>`,
      String.raw`<p>For speed, draw all the indices at once: <code>idx = rng.integers(0, len(data), size=(n_boot, len(data)))</code>, then <code>data[idx].mean(axis=1)</code> gives all the resampled means. Finish with the sample standard deviation of those means, using <code>ddof=1</code>.</p>`,
    ],
  approach: String.raw`<p>Generate $B$ resamples of the same size as the data, drawn with replacement; compute the mean of each; return the standard deviation of those $B$ means.</p>`,
  steps: [
      { title: "Vectorised resampling", body: String.raw`<pre><code>def bootstrap_error(data, n_boot, rng):
    data = np.asarray(data)
    idx = rng.integers(0, len(data), size=(n_boot, len(data)))
    means = data[idx].mean(axis=1)
    return means.std(ddof=1)</code></pre>` },
      { title: "Checking against theory", body: String.raw`<p>For the normal sample the bootstrap error agrees with $s/\sqrt N \approx 0.205$ to within a couple of per cent (the bootstrap itself has a sampling error of about $1/\sqrt{2B}$, roughly $1.6\%$ for $B = 2000$). The agreement also holds for skewed data, because the mean of $N = 200$ points is already close to Gaussian.</p>` },
      { title: "A median", body: String.raw`<p>Replace <code>.mean(axis=1)</code> by <code>np.median(..., axis=1)</code>. Nothing else changes, which is exactly the appeal of the method: for the median, which has no simple closed-form error for general data, the bootstrap spread is a good estimate.</p>` },
    ],
  solution: String.raw`import numpy as np

rng = np.random.default_rng(5)
data = rng.normal(loc=10.0, scale=3.0, size=200)    # one measured sample


def bootstrap_error(data, n_boot, rng):
    """Bootstrap estimate of the standard error of the mean of data."""
    data = np.asarray(data)
    idx = rng.integers(0, len(data), size=(n_boot, len(data)))
    means = data[idx].mean(axis=1)
    return means.std(ddof=1)


print(f"bootstrap error = {bootstrap_error(data, 2000, np.random.default_rng(7)):.4f}")
print(f"s / sqrt(N)     = {data.std(ddof=1) / np.sqrt(len(data)):.4f}")
`,
  output: String.raw`bootstrap error = 0.2091
s / sqrt(N)     = 0.2045`,
  answer: String.raw`<p>Bootstrap error $\approx 0.209$ against $s/\sqrt N \approx 0.205$ for the normal sample: they agree to a couple of per cent.</p>`,
},
];
