import { SOURCES } from '../model/defaults'

export function Methodology({ trials }: { trials: number }) {
  return (
    <section className="method" id="method" aria-labelledby="method-h">
      <div className="method-inner">
        <h2 id="method-h">How the forecast works</h2>
        <p className="method-lede">
          A simplified version of FAIR (Factor Analysis of Information Risk), the open standard for putting cyber risk in
          dollars. Risk is how often a loss happens times how much it costs, and both are uncertain, so the model
          simulates {trials.toLocaleString('en-US')} possible years instead of multiplying two averages.
        </p>

        <div className="method-grid">
          <div>
            <h3>Each simulated year</h3>
            <ol className="steps">
              <li>
                <strong>Draw this year's breach rate</strong> from a PERT distribution shaped by your low, most likely
                and high estimates.
              </li>
              <li>
                <strong>Draw how many breaches happen</strong> from a Poisson distribution with that rate. Most years
                have none.
              </li>
              <li>
                <strong>Draw a cost for each breach</strong> from a second PERT distribution, and add them up.
              </li>
            </ol>
            <p>
              Sorting the {trials.toLocaleString('en-US')} yearly totals gives the figures above. The 1-in-10 year loss
              is the 90th percentile: a year that bad or worse happens about once a decade. The loss exceedance curve
              plots, for every dollar amount, the share of years that lose more.
            </p>
          </div>

          <div>
            <h3>Pricing a control</h3>
            <p>
              A control can prevent breaches (it scales the rate down) or make each one cheaper (it scales the cost
              down). Several controls combine by multiplying, so overlapping protection isn't counted twice.
            </p>
            <p className="formula" aria-label="Return on security investment equals risk removed minus control cost, divided by control cost">
              ROSI = (risk removed − cost) ÷ cost
            </p>
            <p>
              Every scenario reuses the same random draws for the same simulated year (common random numbers). A
              control can only remove breaches from a year, never add them, so the difference between scenarios comes
              from the control and not from sampling noise.
            </p>
          </div>

          <div>
            <h3>Where the numbers come from</h3>
            <p>
              The most likely breach cost defaults to IBM's 2026 financial-services average of $6.3M. The global average
              is a record $4.99M, up 12% in a year, and the U.S. average is $11.5M. IBM also found that organizations
              using security AI and automation extensively paid $1.93M less per breach.
            </p>
            <p>
              Everything else is an assumption for a fictional company, Harborline Financial: the breach rate, the
              low and high costs, and every control's price and effect. Control effects in particular have no reliable
              published figures. Change them to match your own estimates.
            </p>
          </div>

          <div>
            <h3>Limits</h3>
            <ul className="plain">
              <li>A model of material breaches only, not every incident.</li>
              <li>Control effects are assumed constant and independent of each other.</li>
              <li>No discounting, no insurance, no regulatory fines modeled separately.</li>
              <li>A portfolio project to show a method. Not financial, insurance or legal advice.</li>
            </ul>
            <h3 className="mt">Privacy</h3>
            <p>
              Runs entirely in your browser. Nothing you type is sent anywhere or stored, and the page makes no
              third-party requests; even the font is served from this site.
            </p>
          </div>
        </div>

        <h3 className="mt">Sources</h3>
        <ul className="sources">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
