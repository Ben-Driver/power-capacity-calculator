<template>
    <div class="pcc">

        <header class="pcc__header">
            <span class="pcc__logo" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>
            </span>
            <div>
                <h1 class="pcc__title">Power Capacity Calculator</h1>
                <p class="pcc__subtitle">Data center rack power &amp; cooling estimator</p>
            </div>
        </header>

        <!-- ===================== INPUTS ===================== -->
        <section class="pcc__panel">
            <h2 class="pcc__section">Rack Layout</h2>
            <div class="pcc__grid">
                <label class="field">
                    <span class="field__label">Number of Racks</span>
                    <span class="field__control">
                        <input type="number" v-model.number="numberOfRacks">
                        <span class="field__unit">Racks</span>
                    </span>
                </label>
                <label class="field">
                    <span class="field__label">Servers per Rack</span>
                    <span class="field__control">
                        <input type="number" v-model.number="serversPerRack">
                        <span class="field__unit">Servers</span>
                    </span>
                </label>
                <label class="field">
                    <span class="field__label">Square Footage</span>
                    <span class="field__control">
                        <input type="number" v-model.number="squareFootage">
                        <span class="field__unit">ft²</span>
                    </span>
                </label>
                <label class="field">
                    <span class="field__label">Power (Voltage)</span>
                    <span class="field__control">
                        <input type="number" v-model.number="powerVAC">
                        <span class="field__unit">VAC</span>
                    </span>
                </label>
                <label class="field">
                    <span class="field__label">Power Supply per Server</span>
                    <span class="field__control">
                        <input type="number" v-model.number="powerPerServer">
                        <span class="field__unit">Watts</span>
                    </span>
                </label>
                <label class="field">
                    <span class="field__label">De-Rating / Production Load</span>
                    <span class="field__control" :class="{ 'field__control--error': productionLoadError }">
                        <input
                            type="number"
                            min="50"
                            max="100"
                            v-model.number="productionLoad"
                            @input="onProductionLoadInput"
                            @blur="onProductionLoadBlur"
                            @keyup.enter="onProductionLoadBlur"
                        />
                        <span class="field__unit">%</span>
                    </span>
                    <span class="field__error" v-if="productionLoadError" role="alert">{{ productionLoadError }}</span>
                </label>
            </div>
        </section>

        <!-- ===================== POWER DRAW ===================== -->
        <h2 class="pcc__section">Power Draw per Server</h2>
        <div class="pcc__stats">
            <div class="stat">
                <span class="stat__label">Amps per Server</span>
                <span class="stat__value">{{ampPerServe | MathRound}}<small>Amps</small></span>
            </div>
            <div class="stat">
                <span class="stat__label">kW per Server <em>(Watts / 1,000)</em></span>
                <span class="stat__value">{{kwPerServe | MathRound}}<small>kW</small></span>
            </div>
        </div>

        <!-- ===================== RACK PLATE RATING ===================== -->
        <h2 class="pcc__section">Rack Layout (Plate Rating)</h2>
        <div class="pcc__stats">
            <div class="stat">
                <span class="stat__label">kW per Rack</span>
                <span class="stat__value">{{kwPerRack | MathRound}}<small>kW</small></span>
            </div>
        </div>

        <!-- ===================== COOLING ===================== -->
        <h2 class="pcc__section">Cooling per Rack <span class="pcc__hint">(Plate Rated &amp; De-Rated)</span></h2>
        <div class="pcc__stats">
            <div class="stat stat--muted">
                <span class="stat__label">BTUs per Kilowatt <em>(constant)</em></span>
                <span class="stat__value">3,412<small>BTUs</small></span>
            </div>
            <div class="stat stat--muted">
                <span class="stat__label">BTUs per Ton of Air <em>(constant)</em></span>
                <span class="stat__value">12,000<small>BTUs</small></span>
            </div>
            <div class="stat stat--muted">
                <span class="stat__label">Latency Multiplier <em>(ambient temp &amp; humidity)</em></span>
                <span class="stat__value">1.35<small>×</small></span>
            </div>
            <div class="stat">
                <span class="stat__label">BTUs per Rack</span>
                <span class="stat__value">{{btuPerRack | NumFormat}}<small>BTUs</small></span>
            </div>
            <div class="stat">
                <span class="stat__label">Sensible Tons of Air per Rack</span>
                <span class="stat__value">{{sensTonPer | MathRound}}<small>Tons</small></span>
            </div>
            <div class="stat">
                <span class="stat__label">Nominal Tons of Air per Rack</span>
                <span class="stat__value">{{nomiTonPer | MathRound}}<small>Tons</small></span>
            </div>
        </div>

        <!-- ===================== TOTALS ===================== -->
        <h2 class="pcc__section">Facility Totals</h2>
        <div class="pcc__grid pcc__grid--totals">
            <div class="stat stat--hero">
                <span class="stat__label">Total Nominal Cooling</span>
                <span class="stat__value">{{nomiTon | MathRound}}<small>Nominal Tons</small></span>
            </div>
            <div class="stat stat--hero">
                <span class="stat__label">Total Kilowatts <em>(Plate Rating)</em></span>
                <span class="stat__value">{{totalKw | MathRound}}<small>kW</small></span>
            </div>
            <div class="stat stat--hero">
                <span class="stat__label">Total Watts per ft² <em>(Plate Rating)</em></span>
                <span class="stat__value">{{wattPer | MathRound}}<small>W/ft²</small></span>
            </div>
        </div>

        <!-- ===================== MAX RACKS ===================== -->
        <header class="pcc__header pcc__header--sub">
            <span class="pcc__logo" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>
            </span>
            <div>
                <h2 class="pcc__title pcc__title--sm">Maximum Number of Racks</h2>
                <p class="pcc__subtitle">Based on usable floor space &amp; layout pitch</p>
            </div>
        </header>

        <section class="pcc__panel">
            <div class="pcc__grid">
                <label class="field">
                    <span class="field__label">Usable Facility Raised Floor Space</span>
                    <span class="field__control">
                        <input type="number" id="count3" v-model.number="maximumRacks">
                        <span class="field__unit">ft²</span>
                    </span>
                </label>
                <label class="field">
                    <span class="field__label">Layout <em>(8-Pitch or 7-Pitch)</em></span>
                    <span class="field__control">
                        <select v-model.number="neededPowerKw">
                            <option :value="7">7</option>
                            <option :value="8">8</option>
                        </select>
                        <span class="field__unit">{{neededPowerKw*2}} ft²</span>
                    </span>
                </label>
            </div>
        </section>

        <h2 class="pcc__section">Maximum Racks &amp; Power</h2>
        <div class="pcc__grid pcc__grid--totals">
            <div class="stat stat--hero">
                <span class="stat__label">Maximum Number of Racks</span>
                <span class="stat__value">{{maxRack}}<small>Racks</small></span>
            </div>
            <div class="stat stat--hero">
                <span class="stat__label">Power Needed for Racks</span>
                <span class="stat__value">{{powRack | NumFormat}}<small>kW</small></span>
            </div>
        </div>

    </div>
</template>
<script>
    export default {
        data() {
            return {
                numberOfRacks: 10,
                serversPerRack: 15,
                squareFootage: 100000,
                powerVAC: 240.00,
                powerPerServer: 240.00,
                productionLoad: 100,
                maximumRacks: 10000,
                neededPowerKw: 7,
                productionLoadError: ''
            };
        },
        filters: {
            NumFormat: function(x) {
                return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
            },
            MathRound: function(x) {
                return Math.round(x*100)/100;
            }
        },
        computed: {
            // Chain preserved exactly as originally written; only moved from
            // methods to computed so Vue caches each result until its inputs change.
            ampPerServe() {
                return (this.powerPerServer / this.powerVAC);
            },
            kwPerServe() {
                return (this.powerPerServer / 1000);
            },
            kwPerRack() {
                return (this.serversPerRack * this.kwPerServe);
            },
            btuPerRack() {
                return ((this.kwPerRack * 3412 * this.productionLoad)/100).toFixed(2);
            },
            sensTonPer() {
                return (this.btuPerRack/12000);
            },
            nomiTonPer() {
                return (this.sensTonPer*1.35);
            },
            nomiTon() {
                return (this.nomiTonPer*this.numberOfRacks);
            },
            totalKw() {
                return ((this.kwPerRack * this.numberOfRacks * this.productionLoad)/100);
            },
            wattPer() {
                return ((this.totalKw*1000)/this.squareFootage*this.productionLoad/100);
            },
            maxRack() {
                return (this.maximumRacks/(this.neededPowerKw*2)).toFixed();
            },
            powRack() {
                return (this.maxRack*this.kwPerRack).toFixed(0);
            }
        },
        methods: {
            // Live feedback while typing: warn if out of range, but don't fight
            // the user by rewriting the field mid-keystroke.
            onProductionLoadInput() {
                const value = this.productionLoad;
                if (value === '' || value === null || isNaN(value)) {
                    this.productionLoadError = 'Enter a value between 50% and 100%.';
                    return;
                }
                this.productionLoadError = (value > 100 || value < 50)
                    ? 'Must be between 50% and 100%.'
                    : '';
            },
            // Hard-enforce the 50-100 range once the user leaves the field.
            onProductionLoadBlur() {
                let value = this.productionLoad;
                if (value === '' || value === null || isNaN(value)) {
                    value = 100;
                }
                this.productionLoad = Math.min(100, Math.max(50, value));
                this.productionLoadError = '';
            }
        }
    }
</script>
<style scoped>
    .pcc {
        --bg: #0b1120;
        --surface: #131c2e;
        --surface-2: #1b2740;
        --border: #263248;
        --text: #e6edf6;
        --muted: #93a4bd;
        --accent: #38bdf8;
        --accent-2: #22d3ee;

        max-width: 680px;
        margin: 24px auto;
        padding: 28px;
        background: var(--bg);
        background-image: radial-gradient(1200px 400px at 100% -10%, rgba(56,189,248,.12), transparent 60%);
        border: 1px solid var(--border);
        border-radius: 18px;
        box-shadow: 0 20px 50px rgba(0,0,0,.45);
        color: var(--text);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
        box-sizing: border-box;
    }
    .pcc *, .pcc *::before, .pcc *::after { box-sizing: border-box; }

    /* ---------- header ---------- */
    .pcc__header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 22px;
    }
    .pcc__header--sub {
        margin-top: 34px;
        padding-top: 24px;
        border-top: 1px solid var(--border);
    }
    .pcc__logo {
        flex: none;
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: linear-gradient(135deg, var(--accent), var(--accent-2));
        box-shadow: 0 6px 18px rgba(56,189,248,.35);
    }
    .pcc__logo svg { width: 26px; height: 26px; fill: #05121f; }
    .pcc__title {
        margin: 0;
        font-size: 22px;
        font-weight: 700;
        letter-spacing: -.02em;
    }
    .pcc__title--sm { font-size: 18px; }
    .pcc__subtitle {
        margin: 2px 0 0;
        font-size: 13px;
        color: var(--muted);
    }

    /* ---------- section labels ---------- */
    .pcc__section {
        margin: 26px 0 12px;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: .12em;
        color: var(--accent);
    }
    .pcc__hint { color: var(--muted); font-weight: 500; text-transform: none; letter-spacing: 0; }

    /* ---------- input panels ---------- */
    .pcc__panel {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 18px;
    }
    .pcc__grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 14px;
    }
    .field { display: flex; flex-direction: column; gap: 7px; }
    .field__label { font-size: 13px; color: var(--muted); }
    .field__label em { font-style: normal; opacity: .8; }
    .field__control {
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--surface-2);
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 0 12px;
        transition: border-color .15s, box-shadow .15s;
    }
    .field__control:focus-within {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px rgba(56,189,248,.18);
    }
    .field__control--error {
        border-color: #f87171;
    }
    .field__control--error:focus-within {
        box-shadow: 0 0 0 3px rgba(248,113,113,.18);
    }
    .field__error {
        font-size: 12px;
        color: #f87171;
        margin-top: -1px;
    }
    .field__control input,
    .field__control select {
        flex: 1;
        width: 100%;
        min-width: 0;
        background: transparent;
        border: 0;
        outline: none;
        color: var(--text);
        /* 16px stops iOS Safari auto-zooming the page when the field is focused */
        font-size: 16px;
        font-weight: 600;
        text-align: right;
        padding: 13px 0;
    }
    .field__control select {
        text-align: left;
        cursor: pointer;
        -webkit-appearance: none;
        appearance: none;
    }
    .field__control select option { color: #000; }
    .field__unit {
        flex: none;
        font-size: 12px;
        color: var(--muted);
        white-space: nowrap;
    }

    /* ---------- result stats ---------- */
    .pcc__stats {
        border: 1px solid var(--border);
        border-radius: 14px;
        overflow: hidden;
        background: var(--surface);
    }
    .stat {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 13px 16px;
        border-bottom: 1px solid var(--border);
    }
    .pcc__stats .stat:last-child { border-bottom: 0; }
    .stat__label { font-size: 13px; color: var(--text); }
    .stat__label em { font-style: normal; font-size: 11px; color: var(--muted); }
    .stat__value {
        flex: none;
        font-size: 18px;
        font-weight: 700;
        color: #fff;
        letter-spacing: -.01em;
        white-space: nowrap;
    }
    .stat__value small {
        margin-left: 6px;
        font-size: 11px;
        font-weight: 500;
        color: var(--muted);
    }
    .stat--muted .stat__value { color: var(--muted); font-weight: 600; }

    /* ---------- hero total cards ---------- */
    .pcc__grid--totals { margin-top: 0; }
    .stat--hero {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 16px 18px;
        background: linear-gradient(160deg, rgba(56,189,248,.12), rgba(34,211,238,.04));
    }
    .stat--hero .stat__label { color: var(--muted); font-size: 12px; }
    .stat--hero .stat__value {
        font-size: 28px;
        background: linear-gradient(135deg, var(--accent), var(--accent-2));
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
    }
    .stat--hero .stat__value small { -webkit-text-fill-color: var(--muted); }

    /* ---------- responsive ---------- */
    @media (max-width: 480px) {
        .pcc { padding: 20px; margin: 12px; }
        .pcc__title { font-size: 20px; }
        .stat--hero .stat__value { font-size: 24px; }
    }
</style>
