export const receiptSource = `<script lang="ts">
  import { Heading, Text } from "mailemon";
  import Layout from "./_layout.svelte";
  import LineItems from "./_line-items.svelte";

  let { brand, items, tax, total, paidOn } = $props();
</script>

<Layout title="Receipt from {brand.name}" {brand}>
  <Heading class="title">Receipt from {brand.name}</Heading>
  <Text class="figure">{total}</Text>
  <Text class="small muted">Paid on {paidOn}</Text>
  <LineItems {items} {tax} />
</Layout>`;

export const welcomeSource = `<script lang="ts">
  import { Body, Button, Heading, Text } from "mailemon";

  let { name, url } = $props();
</script>

<Body>
  <Heading>Welcome, {name}</Heading>
  <Text>The Acme account is ready.</Text>
  <Button href={url}>Open Acme</Button>
</Body>`;

export const welcomeHtml = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tbody><tr>
    <td style="color: #1a1a1a; background-color: #f4f4f5;">
      <h1 style="margin: 0 0 16px; font-size: 32px; line-height: 40px;">
        Welcome, Ada
      </h1>
      <p style="margin: 0 0 16px; font-size: 16px; line-height: 24px;">
        The Acme account is ready.
      </p>
      <a href="https://acme.com/start" style="background-color: #2563eb;
        display: inline-block; padding: 12px 20px; mso-padding-alt: 0px;">
        <!--[if mso]><i style="mso-font-width:500%;mso-text-raise:18pt" hidden>&#8202;&#8202;</i><![endif]-->
        <span style="mso-text-raise: 9pt;">Open Acme</span>
        <!--[if mso]><i style="mso-font-width:500%" hidden>&#8202;&#8202;&#8203;</i><![endif]-->
      </a>
    </td>
  </tr></tbody>
</table>`;
