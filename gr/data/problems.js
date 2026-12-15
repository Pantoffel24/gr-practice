/* Problem data for Intro GR Practice.
   - Strings use String.raw so LaTeX backslashes can be written as-is.
   - Inline maths: $...$   Display maths: $$...$$
   - Avoid the character sequence dollar-brace and the less-than sign inside strings
     (use \lt in LaTeX).
   - To add a problem, copy an entry, give it a unique id, and set `section` to one of the ids below.
   Reading pointers refer to Schutz (2nd ed.) and Carroll (2004) chapters. They are topic pointers only. */

window.SECTIONS = [
  { id: 'sr',    name: 'Spacetime and special relativity' },
  { id: 'geom',  name: 'Geometry and curvature' },
  { id: 'weak',  name: 'Weak fields and clocks' },
  { id: 'schw',  name: 'Schwarzschild spacetime' },
  { id: 'tests', name: 'Classic tests of GR' },
];

window.PROBLEMS = [

/* ------------------------------------------------------------------ */
{
  id: 'sr-proper-time',
  section: 'sr',
  level: 1,
  title: 'Proper time of a moving traveller',
  conventions: String.raw`Signature $(-,+,+,+)$. Work in units with $c = 1$ (years and light-years).`,
  refs: ['Schutz Ch. 1', 'Carroll Ch. 1'],
  statement: String.raw`
    <p>A traveller moves in a straight line at constant speed $v = 0.6$ relative to an inertial frame $S$.
    During $\Delta t = 10$ years of $S$-time:</p>
    <ol type="a">
      <li>How far does the traveller move in $S$?</li>
      <li>What is the spacetime interval $\Delta s^2$ between the start and end events?</li>
      <li>Use the interval to find the proper time $\Delta\tau$ elapsed for the traveller.</li>
    </ol>`,
  hints: [
    String.raw`<p>For two events on a timelike worldline, $\Delta s^2 = -\Delta t^2 + \Delta x^2$, and the proper time is defined by $\Delta s^2 = -\Delta\tau^2$.</p>`,
    String.raw`<p>The interval is invariant. In the traveller's own frame both events occur at the same place.</p>`,
  ],
  approach: String.raw`<p>Compute $\Delta s^2$ in frame $S$, then use invariance: in the traveller's rest frame $\Delta x' = 0$, so $\Delta s^2 = -\Delta\tau^2$.</p>`,
  steps: [
    { title: 'Distance in S', body: String.raw`<p>$\Delta x = v\,\Delta t = 0.6 \times 10 = 6$ light-years.</p>` },
    { title: 'Interval', body: String.raw`<p>$$\Delta s^2 = -(10)^2 + (6)^2 = -64\ \text{yr}^2.$$ It is negative, so the separation is timelike, as it must be for a massive traveller.</p>` },
    { title: 'Proper time', body: String.raw`<p>$\Delta\tau = \sqrt{-\Delta s^2} = \sqrt{64} = 8$ years.</p>
      <p>Check with the time-dilation formula: $\Delta\tau = \Delta t\sqrt{1 - v^2} = 10 \times 0.8 = 8$ years.</p>` },
  ],
  answer: String.raw`<p>$\Delta x = 6$ ly, $\Delta s^2 = -64\ \text{yr}^2$, $\Delta\tau = 8$ yr.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'sr-four-velocity',
  section: 'sr',
  level: 1,
  title: 'Normalisation of the four-velocity',
  conventions: String.raw`Signature $(-,+,+,+)$, coordinates $x^\mu = (ct, x, y, z)$, $\eta_{\mu\nu} = \mathrm{diag}(-1,1,1,1)$.`,
  refs: ['Schutz Ch. 1 - 2', 'Carroll Ch. 1'],
  statement: String.raw`
    <p>A particle has ordinary velocity $\vec v$ in an inertial frame. Define its four-velocity $u^\mu = dx^\mu/d\tau$,
    with $\tau$ the proper time and $\gamma = (1 - v^2/c^2)^{-1/2}$.</p>
    <ol type="a">
      <li>Show that $u^\mu = \gamma\,(c, \vec v)$.</li>
      <li>Show that $u^\mu u_\mu = -c^2$.</li>
      <li>Why does the result in (b) hold in every inertial frame?</li>
    </ol>`,
  hints: [
    String.raw`<p>Relate $d\tau$ to $dt$ using $c^2 d\tau^2 = -\eta_{\mu\nu}\,dx^\mu dx^\nu$.</p>`,
  ],
  approach: String.raw`<p>Write $dx^\mu/d\tau = (dt/d\tau)\,(dx^\mu/dt)$ and use $d\tau = dt/\gamma$. Then contract with the metric.</p>`,
  steps: [
    { title: 'Components', body: String.raw`<p>From $c^2d\tau^2 = c^2dt^2 - d\vec x^{\,2}$ we get $d\tau = dt\sqrt{1 - v^2/c^2} = dt/\gamma$.
      Hence $u^0 = c\,dt/d\tau = \gamma c$ and $u^i = (dx^i/dt)(dt/d\tau) = \gamma v^i$.</p>` },
    { title: 'Norm', body: String.raw`<p>$$u^\mu u_\mu = \eta_{\mu\nu}u^\mu u^\nu = -\gamma^2c^2 + \gamma^2 v^2 = -\gamma^2c^2\left(1 - \frac{v^2}{c^2}\right) = -c^2.$$</p>` },
    { title: 'Frame independence', body: String.raw`<p>$u^\mu u_\mu$ is a scalar built by contracting two vectors with the metric, so it takes the same value in all inertial frames.
      In the rest frame $\vec v = 0$, $\gamma = 1$ and $u^\mu = (c, 0, 0, 0)$, which has norm $-c^2$ immediately. That fixes the value everywhere.</p>` },
  ],
  answer: String.raw`<p>$u^\mu = \gamma(c, \vec v)$ and $u^\mu u_\mu = -c^2$, an invariant.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'geom-polar-christoffel',
  section: 'geom',
  level: 1,
  title: 'Christoffel symbols of the flat plane in polar coordinates',
  conventions: String.raw`$\Gamma^a_{\ bc} = \tfrac12 g^{ad}\left(\partial_b g_{dc} + \partial_c g_{db} - \partial_d g_{bc}\right)$. Dots denote $d/d\lambda$ with $\lambda$ an affine parameter.`,
  refs: ['Schutz Ch. 5 - 6', 'Carroll Ch. 3'],
  statement: String.raw`
    <p>The Euclidean plane in polar coordinates has $ds^2 = dr^2 + r^2\,d\theta^2$.</p>
    <ol type="a">
      <li>Compute all non-zero Christoffel symbols.</li>
      <li>Write down the geodesic equations.</li>
      <li>Show that they imply $r^2\dot\theta$ is constant along a geodesic, and say what this means physically.</li>
    </ol>`,
  hints: [
    String.raw`<p>Only $g_{\theta\theta} = r^2$ is non-constant, and it depends only on $r$. So the only non-zero metric derivative is $\partial_r g_{\theta\theta} = 2r$.</p>`,
    String.raw`<p>The inverse metric is $g^{rr} = 1$, $g^{\theta\theta} = 1/r^2$.</p>`,
  ],
  approach: String.raw`<p>Insert the metric into the Christoffel formula. Every non-zero symbol must contain $\partial_r g_{\theta\theta}$. Then use $\ddot x^a + \Gamma^a_{\ bc}\dot x^b\dot x^c = 0$.</p>`,
  steps: [
    { title: 'Radial symbol', body: String.raw`<p>$$\Gamma^r_{\ \theta\theta} = \tfrac12 g^{rr}\left(2\partial_\theta g_{r\theta} - \partial_r g_{\theta\theta}\right) = -\tfrac12(2r) = -r.$$</p>` },
    { title: 'Angular symbols', body: String.raw`<p>$$\Gamma^\theta_{\ r\theta} = \Gamma^\theta_{\ \theta r} = \tfrac12 g^{\theta\theta}\,\partial_r g_{\theta\theta} = \tfrac12\cdot\frac{1}{r^2}\cdot 2r = \frac1r.$$ All other components vanish.</p>` },
    { title: 'Geodesic equations', body: String.raw`<p>$$\ddot r - r\,\dot\theta^2 = 0, \qquad \ddot\theta + \frac2r\,\dot r\,\dot\theta = 0.$$</p>` },
    { title: 'Conserved quantity', body: String.raw`<p>Multiply the second equation by $r^2$:
      $$r^2\ddot\theta + 2r\dot r\dot\theta = \frac{d}{d\lambda}\left(r^2\dot\theta\right) = 0.$$
      So $r^2\dot\theta$ is constant: the angular momentum per unit mass about the origin. A straight line has constant angular momentum about any point.
      The term $r\dot\theta^2$ in the radial equation is the familiar centrifugal term. A free particle has no real acceleration, but $\ddot r \neq 0$ because the coordinate basis rotates along the path.</p>` },
  ],
  answer: String.raw`<p>$\Gamma^r_{\ \theta\theta} = -r$, $\Gamma^\theta_{\ r\theta} = \Gamma^\theta_{\ \theta r} = 1/r$, all others zero. Geodesics satisfy $\ddot r = r\dot\theta^2$ and $\frac{d}{d\lambda}(r^2\dot\theta) = 0$.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'geom-sphere-geodesics',
  section: 'geom',
  level: 2,
  title: 'Geodesics on a sphere',
  conventions: String.raw`Metric $ds^2 = a^2\left(d\theta^2 + \sin^2\theta\,d\phi^2\right)$. Dots denote $d/d\lambda$.`,
  refs: ['Schutz Ch. 5 - 6', 'Carroll Ch. 3'],
  statement: String.raw`
    <p>Consider a sphere of radius $a$ with the metric above.</p>
    <ol type="a">
      <li>Show that the non-zero Christoffel symbols are $\Gamma^\theta_{\ \phi\phi} = -\sin\theta\cos\theta$ and $\Gamma^\phi_{\ \theta\phi} = \Gamma^\phi_{\ \phi\theta} = \cot\theta$.</li>
      <li>Write down the geodesic equations.</li>
      <li>Show that the equator $\theta = \pi/2$ is a geodesic, but that no other circle of constant latitude is.</li>
    </ol>`,
  hints: [
    String.raw`<p>For (a), the only non-zero metric derivative is $\partial_\theta g_{\phi\phi} = 2a^2\sin\theta\cos\theta$.</p>`,
    String.raw`<p>For (c), a curve of constant latitude has $\dot\theta = \ddot\theta = 0$. Put that into the $\theta$ geodesic equation.</p>`,
  ],
  approach: String.raw`<p>Compute the two independent symbols from the formula, write $\ddot x^a + \Gamma^a_{\ bc}\dot x^b\dot x^c = 0$ for $a = \theta, \phi$, and test the constant-latitude ansatz.</p>`,
  steps: [
    { title: 'Metric data', body: String.raw`<p>$g_{\theta\theta} = a^2$, $g_{\phi\phi} = a^2\sin^2\theta$, $g^{\theta\theta} = 1/a^2$, $g^{\phi\phi} = 1/(a^2\sin^2\theta)$. The only non-zero derivative is $\partial_\theta g_{\phi\phi} = 2a^2\sin\theta\cos\theta$.</p>` },
    { title: 'Christoffel symbols', body: String.raw`<p>$$\Gamma^\theta_{\ \phi\phi} = -\tfrac12 g^{\theta\theta}\partial_\theta g_{\phi\phi} = -\tfrac12\cdot\frac{1}{a^2}\cdot 2a^2\sin\theta\cos\theta = -\sin\theta\cos\theta,$$
      $$\Gamma^\phi_{\ \theta\phi} = \tfrac12 g^{\phi\phi}\partial_\theta g_{\phi\phi} = \tfrac12\cdot\frac{1}{a^2\sin^2\theta}\cdot 2a^2\sin\theta\cos\theta = \cot\theta.$$
      The radius $a$ drops out, as expected for geodesics.</p>` },
    { title: 'Geodesic equations', body: String.raw`<p>$$\ddot\theta - \sin\theta\cos\theta\,\dot\phi^2 = 0, \qquad \ddot\phi + 2\cot\theta\,\dot\theta\,\dot\phi = 0.$$</p>` },
    { title: 'Constant latitude', body: String.raw`<p>Set $\theta = \theta_0$. The $\theta$ equation becomes $\sin\theta_0\cos\theta_0\,\dot\phi^2 = 0$. For a moving particle $\dot\phi \neq 0$, and $\sin\theta_0 \neq 0$ away from the poles, so we need $\cos\theta_0 = 0$, i.e. $\theta_0 = \pi/2$.</p>
      <p>The $\phi$ equation then reads $\ddot\phi = 0$, so $\phi = \phi_0 + \Omega\lambda$: uniform motion along the equator. Every other latitude circle fails the $\theta$ equation, so it is not a geodesic. The geodesics of the sphere are the great circles.</p>` },
  ],
  answer: String.raw`<p>$\Gamma^\theta_{\ \phi\phi} = -\sin\theta\cos\theta$, $\Gamma^\phi_{\ \theta\phi} = \cot\theta$. Constant latitude requires $\sin\theta_0\cos\theta_0 = 0$, so only the equator ($\theta_0 = \pi/2$) is a geodesic.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'geom-sphere-curvature',
  section: 'geom',
  level: 2,
  title: 'Curvature of the two-sphere',
  conventions: String.raw`$R^a_{\ bcd} = \partial_c\Gamma^a_{\ bd} - \partial_d\Gamma^a_{\ bc} + \Gamma^a_{\ ce}\Gamma^e_{\ bd} - \Gamma^a_{\ de}\Gamma^e_{\ bc}$, and $R_{bd} = R^a_{\ bad}$.`,
  refs: ['Schutz Ch. 6', 'Carroll Ch. 3'],
  statement: String.raw`
    <p>Use the Christoffel symbols of the sphere of radius $a$ from the previous problem, $\Gamma^\theta_{\ \phi\phi} = -\sin\theta\cos\theta$ and $\Gamma^\phi_{\ \theta\phi} = \cot\theta$.</p>
    <ol type="a">
      <li>Compute $R_{\theta\theta}$ and $R_{\phi\phi}$.</li>
      <li>Compute the Ricci scalar $R = g^{ab}R_{ab}$.</li>
      <li>Is the result what you expect for a surface of constant positive curvature?</li>
    </ol>`,
  hints: [
    String.raw`<p>$R_{\phi\phi} = R^\theta_{\ \phi\theta\phi}$ and $R_{\theta\theta} = R^\phi_{\ \theta\phi\theta}$. Many terms vanish because $\Gamma^\theta_{\ \theta e} = 0$ for every $e$.</p>`,
    String.raw`<p>In two dimensions the whole Riemann tensor has a single independent component, so these two Ricci components must be consistent with each other.</p>`,
  ],
  approach: String.raw`<p>Evaluate the defining formula for $R^\theta_{\ \phi\theta\phi}$ and $R^\phi_{\ \theta\phi\theta}$, using the two non-zero symbols (and their symmetric partners), then contract with the inverse metric.</p>`,
  steps: [
    { title: '$R_{\phi\phi}$', body: String.raw`<p>$$R_{\phi\phi} = \partial_\theta\Gamma^\theta_{\ \phi\phi} - \partial_\phi\Gamma^\theta_{\ \phi\theta} + \Gamma^\theta_{\ \theta e}\Gamma^e_{\ \phi\phi} - \Gamma^\theta_{\ \phi e}\Gamma^e_{\ \phi\theta}.$$
      The second term vanishes (no $\phi$ dependence), and so does the third ($\Gamma^\theta_{\ \theta e} = 0$). The last term has only $e = \phi$: $\Gamma^\theta_{\ \phi\phi}\Gamma^\phi_{\ \phi\theta} = -\sin\theta\cos\theta\cdot\cot\theta = -\cos^2\theta$. So
      $$R_{\phi\phi} = -(\cos^2\theta - \sin^2\theta) + \cos^2\theta = \sin^2\theta.$$</p>` },
    { title: '$R_{\theta\theta}$', body: String.raw`<p>$$R_{\theta\theta} = \partial_\phi\Gamma^\phi_{\ \theta\theta} - \partial_\theta\Gamma^\phi_{\ \theta\phi} + \Gamma^\phi_{\ \phi e}\Gamma^e_{\ \theta\theta} - \Gamma^\phi_{\ \theta e}\Gamma^e_{\ \theta\phi}.$$
      $\Gamma^e_{\ \theta\theta} = 0$ for all $e$, and $\Gamma^\phi_{\ \theta\theta} = 0$, so
      $$R_{\theta\theta} = -\partial_\theta\cot\theta - \cot^2\theta = \frac{1}{\sin^2\theta} - \frac{\cos^2\theta}{\sin^2\theta} = 1.$$</p>` },
    { title: 'Ricci scalar', body: String.raw`<p>$$R = g^{\theta\theta}R_{\theta\theta} + g^{\phi\phi}R_{\phi\phi} = \frac{1}{a^2} + \frac{\sin^2\theta}{a^2\sin^2\theta} = \frac{2}{a^2}.$$</p>` },
    { title: 'Interpretation', body: String.raw`<p>$R$ is a positive constant, independent of position: the sphere is homogeneous and positively curved. In two dimensions $R = 2K$ with $K$ the Gaussian curvature, and indeed $K = 1/a^2$. Note also $R_{ab} = (R/2)\,g_{ab}$, as it must be in 2D.</p>` },
  ],
  answer: String.raw`<p>$R_{\theta\theta} = 1$, $R_{\phi\phi} = \sin^2\theta$, and $R = 2/a^2$ (Gaussian curvature $K = 1/a^2$).</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'weak-clock-height',
  section: 'weak',
  level: 1,
  title: 'Clocks at different heights',
  conventions: String.raw`Signature $(-,+,+,+)$. Weak static field: $ds^2 = -\left(1 + \frac{2\Phi}{c^2}\right)c^2dt^2 + \left(1 - \frac{2\Phi}{c^2}\right)d\vec x^{\,2}$, with $|\Phi| \ll c^2$.`,
  refs: ['Schutz Ch. 7', 'Carroll Ch. 4 and 6'],
  statement: String.raw`
    <ol type="a">
      <li>Show that a clock at rest in this metric ticks at $d\tau \approx (1 + \Phi/c^2)\,dt$.</li>
      <li>Two identical clocks sit at rest on a mountain, a height $h = 1.0$ km apart. Take $\Phi = gz$ with $g = 9.81\ \mathrm{m\,s^{-2}}$. Which clock runs faster, and by what fraction?</li>
      <li>By how much do the two clocks differ after one year?</li>
    </ol>`,
  hints: [
    String.raw`<p>A clock at rest has $d\vec x = 0$, and $c^2d\tau^2 = -ds^2$.</p>`,
    String.raw`<p>Use $(1+\epsilon)^{1/2} \approx 1 + \epsilon/2$ for small $\epsilon$.</p>`,
  ],
  approach: String.raw`<p>Set $d\vec x = 0$ to get $d\tau/dt$, compare the two heights, and multiply the fractional difference by the elapsed time.</p>`,
  steps: [
    { title: 'Proper time of a static clock', body: String.raw`<p>$$c^2d\tau^2 = \left(1 + \frac{2\Phi}{c^2}\right)c^2dt^2 \ \Rightarrow\ d\tau = \left(1 + \frac{2\Phi}{c^2}\right)^{1/2}dt \approx \left(1 + \frac{\Phi}{c^2}\right)dt.$$</p>` },
    { title: 'Which runs faster', body: String.raw`<p>The higher clock sits at larger $\Phi$ (here $\Phi = gz$ increases with height), so it accumulates more proper time per unit coordinate time: it runs faster.
      $$\frac{\Delta\tau_{\rm high} - \Delta\tau_{\rm low}}{\Delta\tau} \approx \frac{\Phi_{\rm high} - \Phi_{\rm low}}{c^2} = \frac{gh}{c^2} = \frac{9.81 \times 1000}{(2.998\times10^8)^2} \approx 1.1\times10^{-13}.$$</p>` },
    { title: 'Accumulated difference', body: String.raw`<p>One year is $3.156\times10^7$ s, so
      $$\Delta T \approx 1.09\times10^{-13} \times 3.156\times10^{7}\ \mathrm{s} \approx 3.4\times10^{-6}\ \mathrm{s}.$$
      About $3.4\ \mu\mathrm{s}$ per year. Optical-lattice clocks are sensitive enough to resolve height differences of order a centimetre.</p>` },
  ],
  answer: String.raw`<p>The higher clock runs faster by $gh/c^2 \approx 1.1\times10^{-13}$, which accumulates to about $3.4\ \mu\mathrm{s}$ per year.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'weak-gps',
  section: 'weak',
  level: 2,
  title: 'GPS clock offset',
  conventions: String.raw`Use $d\tau/dt \approx 1 + \Phi/c^2 - v^2/(2c^2)$ for a clock moving with speed $v$ in a weak field, with $\Phi = -GM/r$. Constants: $GM_\oplus = 3.986\times10^{14}\ \mathrm{m^3\,s^{-2}}$, $R_\oplus = 6371$ km, $c = 2.998\times10^8\ \mathrm{m\,s^{-1}}$.`,
  refs: ['Schutz Ch. 7', 'Carroll Ch. 4'],
  statement: String.raw`
    <p>A GPS satellite is on a circular orbit of radius $r = 26\,571$ km. Compare its clock with an identical clock at rest at $R_\oplus$ in a non-rotating frame (ignore Earth's rotation and oblateness).</p>
    <ol type="a">
      <li>Find the fractional rate offset due to the gravitational potential, and convert it to $\mu$s per day.</li>
      <li>Find the offset due to the satellite's motion, in $\mu$s per day.</li>
      <li>Give the net offset, and the ranging error it would cause per day if uncorrected.</li>
    </ol>`,
  hints: [
    String.raw`<p>Satellite rate minus ground rate: the gravitational part is $\dfrac{GM}{c^2}\left(\dfrac{1}{R_\oplus} - \dfrac{1}{r}\right)$.</p>`,
    String.raw`<p>The orbital speed follows from Newtonian circular motion: $v^2 = GM/r$.</p>`,
  ],
  approach: String.raw`<p>Write the rate of each clock to first order, subtract (satellite minus ground), and multiply by $86\,400$ s. The two effects have opposite signs.</p>`,
  steps: [
    { title: 'Gravitational part', body: String.raw`<p>$GM/c^2 = 4.435\times10^{-3}$ m, so
      $$\frac{GM}{c^2}\left(\frac1{R_\oplus} - \frac1r\right) = 4.435\times10^{-3}\left(1.570\times10^{-7} - 3.764\times10^{-8}\right) \approx 5.29\times10^{-10}.$$
      Over a day: $5.29\times10^{-10}\times 86\,400\ \mathrm{s} \approx +45.7\ \mu\mathrm{s}$. The satellite clock runs fast because it sits higher in the potential.</p>` },
    { title: 'Velocity part', body: String.raw`<p>$v^2 = GM/r = 1.500\times10^{7}\ \mathrm{m^2\,s^{-2}}$ ($v \approx 3.87$ km/s), so
      $$-\frac{v^2}{2c^2} = -8.35\times10^{-11} \ \Rightarrow\ -7.2\ \mu\mathrm{s\ per\ day}.$$
      Moving clocks run slow.</p>` },
    { title: 'Net effect', body: String.raw`<p>$$\Delta \approx 45.7 - 7.2 \approx +38.5\ \mu\mathrm{s\ per\ day}.$$
      Multiplying by $c$: $2.998\times10^8 \times 38.5\times10^{-6} \approx 1.15\times10^{4}$ m, about $11.5$ km of accumulated ranging error per day. This is why the satellite clocks are deliberately offset in frequency before launch.</p>` },
  ],
  answer: String.raw`<p>Gravity: $+45.7\ \mu$s/day. Motion: $-7.2\ \mu$s/day. Net: $\approx +38.5\ \mu$s/day, equivalent to roughly $11.5$ km/day of ranging error if ignored.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'weak-solar-redshift',
  section: 'weak',
  level: 1,
  title: 'Gravitational redshift from the Sun',
  conventions: String.raw`Use the Schwarzschild exterior metric. $GM_\odot = 1.327\times10^{20}\ \mathrm{m^3\,s^{-2}}$, $R_\odot = 6.957\times10^{8}$ m.`,
  refs: ['Schutz Ch. 7', 'Carroll Ch. 4 and 7'],
  statement: String.raw`
    <p>A static source on the solar surface emits light of frequency $\nu_e$ (measured by the source). The light is received far away.</p>
    <ol type="a">
      <li>Show that $\nu_\infty/\nu_e = \sqrt{1 - 2GM/(R c^2)}$.</li>
      <li>Find the fractional redshift $z$ to leading order, and evaluate it for the Sun.</li>
      <li>What Doppler velocity would mimic this shift?</li>
    </ol>`,
  hints: [
    String.raw`<p>The metric is independent of $t$, so $E_\infty = -p_t$ is conserved along the photon path.</p>`,
    String.raw`<p>A static observer has $u^\mu = (1/\sqrt{-g_{tt}},0,0,0)$, and measures energy $E_{\rm loc} = -p_\mu u^\mu$.</p>`,
  ],
  approach: String.raw`<p>Compare the conserved energy $-p_t$ with the locally measured energy at the emitter, then expand for $GM/(Rc^2) \ll 1$.</p>`,
  steps: [
    { title: 'Local versus conserved energy', body: String.raw`<p>At the emitter, $E_{\rm loc} = -p_t u^t = -p_t/\sqrt{-g_{tt}}$. With $-g_{tt} = 1 - 2GM/(Rc^2)$ and $E_\infty = -p_t$:
      $$\frac{\nu_\infty}{\nu_e} = \frac{E_\infty}{E_{\rm loc}} = \sqrt{-g_{tt}(R)} = \sqrt{1 - \frac{2GM}{Rc^2}}.$$</p>` },
    { title: 'Redshift', body: String.raw`<p>Define $z = \nu_e/\nu_\infty - 1 = \left(1 - \frac{2GM}{Rc^2}\right)^{-1/2} - 1 \approx \frac{GM}{Rc^2}$. Numerically
      $$z \approx \frac{1.327\times10^{20}}{(6.957\times10^{8})(8.988\times10^{16})} \approx 2.12\times10^{-6}.$$</p>` },
    { title: 'Equivalent Doppler speed', body: String.raw`<p>$v = cz \approx 2.998\times10^8 \times 2.12\times10^{-6} \approx 640\ \mathrm{m\,s^{-1}}$. This is comparable to the convective motions in the solar atmosphere, which is why measuring the solar redshift cleanly is difficult.</p>` },
  ],
  answer: String.raw`<p>$\nu_\infty/\nu_e = \sqrt{1 - 2GM/(Rc^2)}$, so $z \approx GM/(Rc^2) \approx 2.1\times10^{-6}$, equivalent to a Doppler speed of about $0.64$ km/s.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'schw-radius',
  section: 'schw',
  level: 1,
  title: 'How compact is the Sun?',
  conventions: String.raw`$GM_\odot = 1.327\times10^{20}\ \mathrm{m^3\,s^{-2}}$, $R_\odot = 6.957\times10^{8}$ m, $GM_\oplus = 3.986\times10^{14}\ \mathrm{m^3\,s^{-2}}$, $R_\oplus = 6.371\times10^{6}$ m, $c = 2.998\times10^8\ \mathrm{m\,s^{-1}}$.`,
  refs: ['Schutz Ch. 11', 'Carroll Ch. 7'],
  statement: String.raw`
    <ol type="a">
      <li>Compute the Schwarzschild radius $r_s = 2GM/c^2$ of the Sun and of the Earth.</li>
      <li>Compute the compactness $GM/(Rc^2)$ of each body.</li>
      <li>What do these numbers tell you about the size of relativistic corrections in the Solar System?</li>
    </ol>`,
  hints: [
    String.raw`<p>Compute $GM/c^2$ first, since it appears in both parts.</p>`,
  ],
  approach: String.raw`<p>Direct evaluation, then compare $r_s$ with the actual radius.</p>`,
  steps: [
    { title: 'Schwarzschild radii', body: String.raw`<p>$$r_{s,\odot} = \frac{2\times1.327\times10^{20}}{8.988\times10^{16}} \approx 2.95\ \mathrm{km}, \qquad r_{s,\oplus} = \frac{2\times3.986\times10^{14}}{8.988\times10^{16}} \approx 8.87\ \mathrm{mm}.$$</p>` },
    { title: 'Compactness', body: String.raw`<p>$$\frac{GM_\odot}{R_\odot c^2} = \frac{r_{s,\odot}}{2R_\odot} \approx 2.1\times10^{-6}, \qquad \frac{GM_\oplus}{R_\oplus c^2} \approx 7.0\times10^{-10}.$$</p>` },
    { title: 'Meaning', body: String.raw`<p>Both bodies are enormously larger than their Schwarzschild radii. Leading relativistic corrections scale with the compactness (or with $GM/(rc^2)$ at orbital radius $r$), so in the Solar System they are of order $10^{-6}$ or much smaller. That is why the Newtonian description works so well, and why tests of GR here demand precise measurements, such as the $43''$ per century perihelion advance of Mercury.</p>` },
  ],
  answer: String.raw`<p>$r_{s,\odot} \approx 2.95$ km, $r_{s,\oplus} \approx 8.87$ mm. Compactness: $\approx 2.1\times10^{-6}$ (Sun) and $\approx 7\times10^{-10}$ (Earth).</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'schw-circular',
  section: 'schw',
  level: 2,
  title: 'Circular orbits: Kepler\'s law and time dilation',
  conventions: String.raw`Geometric units $G = c = 1$. $ds^2 = -\left(1 - \frac{2M}{r}\right)dt^2 + \left(1 - \frac{2M}{r}\right)^{-1}dr^2 + r^2\left(d\theta^2 + \sin^2\theta\,d\phi^2\right)$. Dots denote $d/d\tau$.`,
  refs: ['Schutz Ch. 11', 'Carroll Ch. 7'],
  statement: String.raw`
    <p>Consider a timelike circular geodesic in the equatorial plane $\theta = \pi/2$ at radius $r$. At $\theta = \pi/2$ the relevant Christoffel symbols are
    $$\Gamma^r_{\ tt} = \frac{M}{r^2}\left(1 - \frac{2M}{r}\right), \qquad \Gamma^r_{\ \phi\phi} = -(r - 2M).$$</p>
    <ol type="a">
      <li>Show that $\Omega = d\phi/dt$ obeys $\Omega^2 = M/r^3$ exactly.</li>
      <li>Find $d\tau/dt$ for such an orbit and evaluate it at $r = 6M$.</li>
      <li>In what sense is $r$ a radius?</li>
    </ol>`,
  hints: [
    String.raw`<p>For a circular orbit $\dot r = \ddot r = 0$. Only the $r$-component of the geodesic equation constrains $\Omega$.</p>`,
    String.raw`<p>Use $\Omega = \dot\phi/\dot t$ and then the normalisation $g_{\mu\nu}\dot x^\mu\dot x^\nu = -1$ for part (b).</p>`,
  ],
  approach: String.raw`<p>Put $\dot r = \ddot r = 0$ in the radial geodesic equation to obtain $\Omega$, then insert into the normalisation condition to get $\dot t$.</p>`,
  steps: [
    { title: 'Radial geodesic equation', body: String.raw`<p>$$\ddot r + \Gamma^r_{\ tt}\dot t^2 + \Gamma^r_{\ \phi\phi}\dot\phi^2 + (\text{terms with } \dot r) = 0.$$
      With $\dot r = \ddot r = 0$:
      $$\frac{M}{r^2}\left(1 - \frac{2M}{r}\right)\dot t^2 = (r - 2M)\,\dot\phi^2.$$</p>` },
    { title: 'Angular velocity', body: String.raw`<p>Dividing by $\dot t^2$ and using $(1 - 2M/r)/(r - 2M) = 1/r$:
      $$\Omega^2 = \frac{M}{r^2}\cdot\frac{1 - 2M/r}{r - 2M} = \frac{M}{r^3}.$$
      This is Kepler's third law, exactly, when $t$ is the coordinate time of a distant static observer and $r$ is the Schwarzschild radial coordinate.</p>` },
    { title: 'Time dilation', body: String.raw`<p>Normalisation with $\dot r = 0$, $\theta = \pi/2$:
      $$-\left(1 - \frac{2M}{r}\right)\dot t^2 + r^2\Omega^2\dot t^2 = -1 \ \Rightarrow\ \dot t^2\left(1 - \frac{2M}{r} - \frac{M}{r}\right) = 1.$$
      Hence $$\frac{d\tau}{dt} = \sqrt{1 - \frac{3M}{r}}.$$
      At $r = 6M$: $d\tau/dt = \sqrt{1 - 1/2} = 1/\sqrt2 \approx 0.707$.</p>` },
    { title: 'Meaning of r', body: String.raw`<p>$r$ is the areal radius: the sphere at coordinate $r$ has area $4\pi r^2$ and circumference $2\pi r$. It is not the proper radial distance to the centre, which is larger than $r$ because $g_{rr} = (1-2M/r)^{-1} > 1$.</p>` },
  ],
  answer: String.raw`<p>$\Omega^2 = M/r^3$, $d\tau/dt = \sqrt{1 - 3M/r}$, which equals $1/\sqrt2$ at $r = 6M$. Here $r$ is the areal radius.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'schw-infall',
  section: 'schw',
  level: 2,
  title: 'Radial free fall: proper time to the singularity',
  conventions: String.raw`Geometric units $G = c = 1$ unless stated. For radial timelike geodesics the conserved energy per unit mass is $E = (1 - 2M/r)\,dt/d\tau$, and $\left(\dfrac{dr}{d\tau}\right)^2 = E^2 - \left(1 - \dfrac{2M}{r}\right)$.`,
  refs: ['Schutz Ch. 11', 'Carroll Ch. 7'],
  statement: String.raw`
    <p>A particle is released from rest at radius $r_0 > 2M$ and falls radially.</p>
    <ol type="a">
      <li>Find $E$ in terms of $r_0$.</li>
      <li>Show that the proper time to reach $r = 0$ is $\tau = \dfrac{\pi}{2}\sqrt{\dfrac{r_0^3}{2M}}$.</li>
      <li>Take $r_0 \to 2M$ and evaluate the result for a black hole of $4.0\times10^6\,M_\odot$. Use $GM_\odot/c^3 = 4.925\ \mu\mathrm{s}$.</li>
    </ol>`,
  hints: [
    String.raw`<p>At the release point $dr/d\tau = 0$, which fixes $E^2$.</p>`,
    String.raw`<p>The integral simplifies with the cycloid substitution $r = \tfrac{r_0}{2}(1 + \cos\eta)$, $\eta \in [0, \pi]$.</p>`,
  ],
  approach: String.raw`<p>Reduce to $\left(dr/d\tau\right)^2 = 2M\left(1/r - 1/r_0\right)$, then integrate $d\tau = -dr/\sqrt{2M(1/r - 1/r_0)}$ from $r_0$ to $0$ with the cycloid substitution.</p>`,
  steps: [
    { title: 'Energy', body: String.raw`<p>$dr/d\tau = 0$ at $r_0$ gives $E^2 = 1 - 2M/r_0$. Then
      $$\left(\frac{dr}{d\tau}\right)^2 = 2M\left(\frac1r - \frac1{r_0}\right).$$</p>` },
    { title: 'Substitution', body: String.raw`<p>Let $r = \tfrac{r_0}{2}(1 + \cos\eta)$, so $dr = -\tfrac{r_0}{2}\sin\eta\,d\eta$ and
      $$\frac1r - \frac1{r_0} = \frac{1 - \cos\eta}{r_0(1 + \cos\eta)} = \frac{\tan^2(\eta/2)}{r_0}.$$
      Hence $|dr/d\tau| = \sqrt{2M/r_0}\,\tan(\eta/2)$.</p>` },
    { title: 'Integrate', body: String.raw`<p>Using $\sin\eta/\tan(\eta/2) = 1 + \cos\eta$:
      $$d\tau = \frac{r_0}{2}\sqrt{\frac{r_0}{2M}}\,(1 + \cos\eta)\,d\eta \ \Rightarrow\ \tau = \frac{r_0}{2}\sqrt{\frac{r_0}{2M}}\,\Big[\eta + \sin\eta\Big]_0^\pi = \frac{\pi}{2}\sqrt{\frac{r_0^3}{2M}}.$$</p>` },
    { title: 'Release at the horizon', body: String.raw`<p>Setting $r_0 = 2M$: $\tau = \frac{\pi}{2}\sqrt{\frac{(2M)^3}{2M}} = \pi M$. Restoring units, $\tau = \pi GM/c^3$. With $M = 4.0\times10^6\,M_\odot$:
      $$\tau \approx \pi \times 4.0\times10^6 \times 4.925\times10^{-6}\ \mathrm{s} \approx 62\ \mathrm{s}.$$
      The fall time is finite and short, scaling linearly with $M$.</p>` },
  ],
  answer: String.raw`<p>$E = \sqrt{1 - 2M/r_0}$, $\tau = \frac{\pi}{2}\sqrt{r_0^3/(2M)}$. From $r_0 = 2M$: $\tau = \pi GM/c^3 \approx 62$ s for $4.0\times10^6\,M_\odot$.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'schw-light-horizon',
  section: 'schw',
  level: 2,
  title: 'Light and the horizon: infinite coordinate time',
  conventions: String.raw`Geometric units $G = c = 1$, Schwarzschild coordinates.`,
  refs: ['Schutz Ch. 11', 'Carroll Ch. 7'],
  statement: String.raw`
    <ol type="a">
      <li>Find the coordinate speed $dr/dt$ of a radial light ray and describe its behaviour as $r \to 2M$.</li>
      <li>Integrate to show that an ingoing light ray needs infinite coordinate time $t$ to reach $r = 2M$.</li>
      <li>Reconcile this with the finite proper time found for infalling matter.</li>
    </ol>`,
  hints: [
    String.raw`<p>A radial null ray has $ds^2 = 0$ with $d\theta = d\phi = 0$.</p>`,
    String.raw`<p>$\dfrac{r}{r - 2M} = 1 + \dfrac{2M}{r - 2M}$.</p>`,
  ],
  approach: String.raw`<p>Solve $ds^2 = 0$ for $dt/dr$ and integrate towards the horizon.</p>`,
  steps: [
    { title: 'Coordinate speed', body: String.raw`<p>$-\left(1 - \frac{2M}{r}\right)dt^2 + \left(1 - \frac{2M}{r}\right)^{-1}dr^2 = 0$, so
      $$\frac{dr}{dt} = \pm\left(1 - \frac{2M}{r}\right).$$
      The coordinate speed tends to $\pm1$ at large $r$ and to $0$ as $r \to 2M$.</p>` },
    { title: 'Integrate', body: String.raw`<p>For an ingoing ray, $dt = -\dfrac{dr}{1 - 2M/r} = -\left(1 + \dfrac{2M}{r - 2M}\right)dr$, so
      $$t = -\left[r + 2M\ln\left(\frac{r}{2M} - 1\right)\right] + \text{const}.$$
      As $r \to 2M^+$ the logarithm tends to $-\infty$, hence $t \to +\infty$.</p>` },
    { title: 'Reconciling the two pictures', body: String.raw`<p>The divergence belongs to the coordinate $t$, which is the proper time only of static observers far away. The infalling particle (or a light ray) crosses $r = 2M$ at a finite proper time (or affine parameter). The metric is singular at $r = 2M$ in these coordinates, but the spacetime is not: ingoing Eddington - Finkelstein coordinates $v = t + r_*$ cover the horizon smoothly. A distant observer never sees the crossing because the signals take ever longer to arrive.</p>` },
  ],
  answer: String.raw`<p>$dr/dt = \pm(1 - 2M/r) \to 0$ at the horizon, and $t = -[r + 2M\ln(r/2M - 1)] + \text{const} \to \infty$ as $r \to 2M$. The horizon is a coordinate singularity of $t$, not a physical one.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'schw-isco',
  section: 'schw',
  level: 3,
  title: 'Effective potential, ISCO and the photon sphere',
  conventions: String.raw`Geometric units $G = c = 1$. Equatorial timelike geodesics: $\left(\dfrac{dr}{d\tau}\right)^2 = E^2 - V(r)$ with $V(r) = \left(1 - \dfrac{2M}{r}\right)\left(1 + \dfrac{L^2}{r^2}\right)$, per unit mass.`,
  refs: ['Schutz Ch. 11', 'Carroll Ch. 7'],
  statement: String.raw`
    <ol type="a">
      <li>Show that circular orbits have $L^2 = \dfrac{Mr^2}{r - 3M}$ and $E^2 = \dfrac{(r - 2M)^2}{r(r - 3M)}$.</li>
      <li>Show that such an orbit is stable only for $r > 6M$.</li>
      <li>Compute the specific binding energy $1 - E$ at the innermost stable circular orbit (ISCO).</li>
      <li>For light, the radial equation is $\left(\dfrac{dr}{d\lambda}\right)^2 = E^2 - L^2\,\dfrac{1 - 2M/r}{r^2}$. Find the radius of the circular photon orbit and say whether it is stable.</li>
    </ol>`,
  hints: [
    String.raw`<p>A circular orbit sits at an extremum of $V$ with $E^2 = V$. Expand $V = 1 - \frac{2M}{r} + \frac{L^2}{r^2} - \frac{2ML^2}{r^3}$ before differentiating.</p>`,
    String.raw`<p>Stability requires $V'' > 0$ at fixed $L$. Eliminate $L^2$ using part (a) after differentiating.</p>`,
  ],
  approach: String.raw`<p>(a) Impose $V' = 0$ and $E^2 = V$. (b) Evaluate $V''$ on the circular orbit and find where it changes sign. (c) Substitute $r = 6M$. (d) Repeat (a) and (b) for the photon potential.</p>`,
  steps: [
    { title: '(a) Circular orbits', body: String.raw`<p>$V' = \dfrac{2M}{r^2} - \dfrac{2L^2}{r^3} + \dfrac{6ML^2}{r^4} = 0$. Multiplying by $r^4/2$:
      $$Mr^2 - L^2 r + 3ML^2 = 0 \ \Rightarrow\ L^2 = \frac{Mr^2}{r - 3M}.$$
      Then
      $$E^2 = V = \left(1 - \frac{2M}{r}\right)\left(1 + \frac{M}{r - 3M}\right) = \frac{(r - 2M)^2}{r(r - 3M)}.$$
      These need $r > 3M$.</p>` },
    { title: '(b) Stability', body: String.raw`<p>$V'' = -\dfrac{4M}{r^3} + \dfrac{6L^2}{r^4} - \dfrac{24ML^2}{r^5}$. Substituting $L^2$:
      $$V'' = \frac{M}{r^3}\left[\frac{6(r - 4M)}{r - 3M} - 4\right] = \frac{2M\,(r - 6M)}{r^3\,(r - 3M)}.$$
      For $r > 3M$ this is positive (stable) iff $r > 6M$. The ISCO is $r_{\rm ISCO} = 6M$.</p>` },
    { title: '(c) Binding energy', body: String.raw`<p>At $r = 6M$: $E^2 = \dfrac{(4M)^2}{6M\cdot3M} = \dfrac89$, so $E = \sqrt{8/9} \approx 0.943$ and
      $$1 - E \approx 0.057.$$
      A particle spiralling in to the ISCO has radiated about $5.7\%$ of its rest-mass energy, the standard efficiency of thin-disc accretion on a non-rotating black hole.</p>` },
    { title: '(d) Photon sphere', body: String.raw`<p>Circular null orbits sit at extrema of $V_\gamma = (1 - 2M/r)/r^2 = r^{-2} - 2Mr^{-3}$:
      $$V_\gamma' = -2r^{-3} + 6Mr^{-4} = 0 \ \Rightarrow\ r = 3M.$$
      $V_\gamma' > 0$ for $r < 3M$ and $\lt 0$ for $r > 3M$, so this is a maximum: the circular photon orbit is unstable.</p>` },
  ],
  answer: String.raw`<p>$L^2 = Mr^2/(r - 3M)$, $E^2 = (r - 2M)^2/[r(r - 3M)]$. Stable iff $r > 6M$ (ISCO at $6M$), where $1 - E = 1 - \sqrt{8/9} \approx 5.7\%$. The photon sphere is at $r = 3M$ and is unstable.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'schw-tidal',
  section: 'schw',
  level: 2,
  title: 'Tidal forces at the horizon',
  conventions: String.raw`SI units. $GM_\odot = 1.327\times10^{20}\ \mathrm{m^3\,s^{-2}}$, $c = 2.998\times10^8\ \mathrm{m\,s^{-1}}$.`,
  refs: ['Schutz Ch. 6 and 11', 'Carroll Ch. 3 and 7'],
  statement: String.raw`
    <p>A person of height $L = 2.0$ m falls feet first towards a black hole. Estimate the difference in gravitational acceleration between head and feet at the Schwarzschild radius, using the Newtonian tidal formula with $r = r_s = 2GM/c^2$.</p>
    <ol type="a">
      <li>Derive $\Delta a \approx 2GML/r^3$ and show that at $r = r_s$ it equals $Lc^6/(4G^2M^2)$.</li>
      <li>Evaluate it for $M = 10\,M_\odot$ and $M = 4.0\times10^{6}\,M_\odot$.</li>
      <li>Which black hole is more dangerous at the horizon, and how does $\Delta a$ scale with $M$?</li>
    </ol>`,
  hints: [
    String.raw`<p>Differentiate $g(r) = GM/r^2$ with respect to $r$ and multiply by the separation $L$.</p>`,
  ],
  approach: String.raw`<p>Take the radial derivative of the Newtonian field, substitute $r = 2GM/c^2$, and evaluate numerically.</p>`,
  steps: [
    { title: 'Tidal formula', body: String.raw`<p>$$\Delta a \approx \left|\frac{dg}{dr}\right|L = \frac{2GM}{r^3}L.$$
      At $r = 2GM/c^2$: $r^3 = 8G^3M^3/c^6$, so
      $$\Delta a = \frac{2GML\,c^6}{8G^3M^3} = \frac{Lc^6}{4G^2M^2}.$$</p>` },
    { title: 'Numbers', body: String.raw`<p>For $M = 10\,M_\odot$: $GM = 1.327\times10^{21}$, so $\Delta a = \dfrac{2.0\times(2.998\times10^{8})^6}{4(1.327\times10^{21})^2} \approx 2.1\times10^{8}\ \mathrm{m\,s^{-2}}$, about $2\times10^{7}\,g$.</p>
      <p>For $M = 4.0\times10^6\,M_\odot$ the mass is $4\times10^5$ times larger, and $\Delta a$ is smaller by the square of that: $\Delta a \approx 1.3\times10^{-3}\ \mathrm{m\,s^{-2}}$, about $10^{-4}\,g$.</p>` },
    { title: 'Scaling and caveat', body: String.raw`<p>$\Delta a \propto M^{-2}$ at the horizon, because $r_s \propto M$. A stellar-mass black hole destroys you well outside its horizon, while you could cross the horizon of a supermassive one without noticing any tidal stress. The tides only become fatal at smaller $r$, inside the horizon.</p>
      <p>This is a Newtonian estimate. The full GR result from geodesic deviation for radial infall gives a stretching of the same form, $2GML/r^3$, in the freely falling frame (quoted here, not derived; see the geodesic-deviation sections of the references).</p>` },
  ],
  answer: String.raw`<p>$\Delta a \approx Lc^6/(4G^2M^2)$ at the horizon: $\approx 2\times10^{8}\ \mathrm{m\,s^{-2}}$ ($\sim 2\times10^7\,g$) for $10\,M_\odot$ and $\approx 1.3\times10^{-3}\ \mathrm{m\,s^{-2}}$ for $4\times10^6\,M_\odot$. It scales as $M^{-2}$.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'tests-perihelion',
  section: 'tests',
  level: 3,
  title: 'Perihelion precession of Mercury',
  conventions: String.raw`Orbit equation for a planet in the Schwarzschild geometry, with $u = 1/r$ and $h$ the specific angular momentum: $\dfrac{d^2u}{d\phi^2} + u = \dfrac{GM}{h^2} + \dfrac{3GM}{c^2}u^2$. Data: $a = 5.791\times10^{10}$ m, $e = 0.2056$, period $87.969$ d, $GM_\odot = 1.327\times10^{20}\ \mathrm{m^3\,s^{-2}}$.`,
  refs: ['Schutz Ch. 11', 'Carroll Ch. 7'],
  statement: String.raw`
    <ol type="a">
      <li>Treat the last term as a small perturbation of the Newtonian orbit and show that the perihelion advances by $\Delta\phi = \dfrac{6\pi GM}{c^2 a(1 - e^2)}$ per orbit.</li>
      <li>Evaluate this for Mercury, in arcseconds per century.</li>
    </ol>`,
  hints: [
    String.raw`<p>The Newtonian ellipse is $u_0 = (1 + e\cos\phi)/\ell$ with semi-latus rectum $\ell = h^2/GM = a(1 - e^2)$.</p>`,
    String.raw`<p>In the perturbed equation, only the part of the forcing proportional to $\cos\phi$ is resonant and grows with $\phi$. The particular solution of $\delta'' + \delta = A\cos\phi$ is $\tfrac{A}{2}\phi\sin\phi$.</p>`,
  ],
  approach: String.raw`<p>Write $u = u_0 + \delta$, keep first order in the small parameter $GM/(c^2\ell)$, isolate the secular term, and recognise it as a slow rotation of the ellipse.</p>`,
  steps: [
    { title: 'Perturbation equation', body: String.raw`<p>$u_0'' + u_0 = GM/h^2 = 1/\ell$ is solved by $u_0 = (1 + e\cos\phi)/\ell$. To first order,
      $$\delta'' + \delta = \frac{3GM}{c^2}u_0^2 = \frac{3GM}{c^2\ell^2}\left(1 + 2e\cos\phi + e^2\cos^2\phi\right).$$</p>` },
    { title: 'Secular term', body: String.raw`<p>The constant and $\cos^2\phi$ pieces give bounded corrections. The term $\dfrac{6GMe}{c^2\ell^2}\cos\phi$ is resonant with the homogeneous solutions, and gives
      $$\delta_{\rm sec} = \frac{3GMe}{c^2\ell^2}\,\phi\sin\phi.$$</p>` },
    { title: 'Recognise a rotating ellipse', body: String.raw`<p>With $\alpha = 3GM/(c^2\ell) \ll 1$,
      $$u \approx \frac1\ell\Big[1 + e\cos\phi + \alpha e\,\phi\sin\phi\Big] \approx \frac1\ell\Big[1 + e\cos\big((1 - \alpha)\phi\big)\Big].$$
      Successive perihelia occur when $(1 - \alpha)\phi = 2\pi n$, i.e. at spacing $2\pi/(1-\alpha) \approx 2\pi(1 + \alpha)$.</p>` },
    { title: 'Advance per orbit', body: String.raw`<p>$$\Delta\phi = 2\pi\alpha = \frac{6\pi GM}{c^2\,a(1 - e^2)}.$$</p>` },
    { title: 'Mercury', body: String.raw`<p>$a(1 - e^2) = 5.791\times10^{10}\times0.9577 = 5.546\times10^{10}$ m, so
      $$\Delta\phi = \frac{6\pi\times1.327\times10^{20}}{(8.988\times10^{16})(5.546\times10^{10})} \approx 5.02\times10^{-7}\ \mathrm{rad\ per\ orbit}.$$
      Orbits per Julian century: $36\,525/87.969 \approx 415.2$. Total: $5.02\times10^{-7}\times415.2 \approx 2.08\times10^{-4}$ rad $\approx 43.0''$.
      This is the GR contribution only. Newtonian perturbations from the other planets account for the rest of Mercury's observed precession, and the $\approx 43''$ residual was the long-standing anomaly that GR explained.</p>` },
  ],
  answer: String.raw`<p>$\Delta\phi = 6\pi GM/\left[c^2a(1 - e^2)\right]$ per orbit, which is $\approx 5.0\times10^{-7}$ rad for Mercury, or $\approx 43''$ per century.</p>`,
},

/* ------------------------------------------------------------------ */
{
  id: 'tests-light-deflection',
  section: 'tests',
  level: 3,
  title: 'Deflection of starlight by the Sun',
  conventions: String.raw`Null geodesics in Schwarzschild, with $u = 1/r$ and impact parameter $b$: $\dfrac{d^2u}{d\phi^2} + u = \dfrac{3GM}{c^2}u^2$. $GM_\odot = 1.327\times10^{20}\ \mathrm{m^3\,s^{-2}}$, $R_\odot = 6.957\times10^{8}$ m.`,
  refs: ['Schutz Ch. 11', 'Carroll Ch. 7'],
  statement: String.raw`
    <ol type="a">
      <li>Solve the null orbit equation to first order in $GM/(c^2b)$ and show that the total deflection angle is $\delta = \dfrac{4GM}{c^2b}$.</li>
      <li>Evaluate it for a ray grazing the solar limb ($b = R_\odot$), in arcseconds.</li>
    </ol>`,
  hints: [
    String.raw`<p>With the right-hand side set to zero, the straight line is $u_0 = \sin\phi/b$.</p>`,
    String.raw`<p>Use $\sin^2\phi = \tfrac12(1 - \cos2\phi)$ on the right-hand side, and find a particular solution of the form $A + B\cos2\phi$.</p>`,
  ],
  approach: String.raw`<p>Insert the straight line on the right-hand side, solve for the first-order correction, and find the two directions $\phi$ at which $u \to 0$ (the incoming and outgoing asymptotes).</p>`,
  steps: [
    { title: 'First-order equation', body: String.raw`<p>$$\delta'' + \delta = \frac{3GM}{c^2b^2}\sin^2\phi = \frac{3GM}{2c^2b^2}\left(1 - \cos2\phi\right).$$</p>` },
    { title: 'Particular solution', body: String.raw`<p>The constant forcing $K/2$ gives $\delta = K/2$. The forcing $-(K/2)\cos2\phi$ gives $\delta = (K/6)\cos2\phi$, since $(-4 + 1)(K/6) = -K/2$. With $K = 3GM/(c^2b^2)$:
      $$u = \frac{\sin\phi}{b} + \frac{GM}{2c^2b^2}\left(3 + \cos2\phi\right).$$</p>` },
    { title: 'Asymptotes', body: String.raw`<p>Incoming side ($\phi$ small): $\sin\phi \approx \phi$ and $3 + \cos2\phi \approx 4$, so $u = 0$ at $\phi \approx -\dfrac{2GM}{c^2b}$.</p>
      <p>Outgoing side ($\phi = \pi + \varepsilon$): $\sin\phi = -\varepsilon$, so $u = 0$ at $\varepsilon = \dfrac{2GM}{c^2b}$.</p>
      <p>The ray sweeps an angle $\pi + \dfrac{4GM}{c^2b}$ rather than $\pi$, so $\delta = \dfrac{4GM}{c^2b}$.</p>` },
    { title: 'Solar limb', body: String.raw`<p>$$\delta = \frac{4\times1.327\times10^{20}}{(8.988\times10^{16})(6.957\times10^{8})} \approx 8.49\times10^{-6}\ \mathrm{rad} \approx 1.75''.$$
      Treating light as Newtonian particles moving at $c$ gives half of this, $2GM/(c^2b)$. The extra factor of two in GR comes from spatial curvature as well as the time-time part of the metric.</p>` },
  ],
  answer: String.raw`<p>$\delta = 4GM/(c^2b)$, which for a ray grazing the Sun is $\approx 8.5\times10^{-6}$ rad $\approx 1.75''$.</p>`,
},

];
