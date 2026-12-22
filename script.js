// Three-way match demo in the hero. All records are sample data.
{
  const FEE = 0.018;
  const orders = [
    { id: '48205', order: 250000, gateway: 250000, bank: 245500 },
    { id: '48206', order: 572200, gateway: 527200, bank: 517710 },
    { id: '48217', order: 662100, gateway: null, bank: null },
    { id: '48229', order: null, gateway: 2400900, bank: 2357684 },
    { id: '48240', order: 52100, gateway: 52100, bank: 46162 },
  ];
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('en-US');

  // Returns the verdict and which slip is out of line.
  const check = o => {
    if (o.gateway === null) return ['Missing in gateway', 'The order is marked paid, but the gateway has no record of it. Ask the gateway for the payment log before shipping.', 'gateway'];
    if (o.order === null) return ['Missing order', 'The gateway collected money that belongs to no order. Find the customer, then create the order or refund it.', 'order'];
    if (o.order !== o.gateway) return ['Amount mismatch', `The gateway captured ${fmt(Math.abs(o.order - o.gateway))} ${o.gateway < o.order ? 'less' : 'more'} than the order. Check for a partial capture or a discount applied after payment.`, 'gateway'];
    const short = o.gateway - Math.round(o.gateway * FEE) - o.bank;
    if (short) return ['Short at bank', `The bank received ${fmt(short)} less than expected after the fee. Ask the gateway for the settlement report.`, 'bank'];
    return ['Matched', 'Order and gateway agree, and the bank received the full amount after the gateway fee. Nothing to do.', null];
  };

  const show = o => {
    const [title, text, off] = check(o);
    for (const k of ['order', 'gateway', 'bank']) {
      $('a-' + k).textContent = o[k] === null ? 'None' : fmt(o[k]);
      document.querySelector('.slip.' + k).classList.toggle('off', k === off);
    }
    $('r-order').textContent = o.order === null ? 'No order found' : 'ORD-' + o.id;
    $('r-gateway').textContent = o.gateway === null ? 'No record' : 'Fee ' + fmt(Math.round(o.gateway * FEE));
    $('r-bank').textContent = o.bank === null ? 'No credit' : 'After fee';
    $('v-title').textContent = title;
    $('v-text').textContent = text;
    for (const b of $('picker').children) b.setAttribute('aria-pressed', b.dataset.id === o.id);
  };

  for (const o of orders) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.id = o.id;
    b.textContent = o.id;
    b.addEventListener('click', () => show(o));
    $('picker').append(b);
  }
  show(orders[1]);
}
