<script setup>
defineProps({ name: { type: String, required: true } });
</script>

<template>
	<Layout>
		<Preheader>Welcome to Acme</Preheader>
		<Container class="max-w-[560px] bg-white p-8">
			<Heading>Welcome to Acme</Heading>
			<Text>Hi {{ name }}, the Acme account is ready.</Text>
			<Text>Three short steps set up the first workspace.</Text>
			<Button
				href="https://acme.com"
				class="rounded-lg bg-[#111111] px-5 py-3 text-white"
				>Open Acme</Button
			>
			<Hr />
			<Text class="text-[13px] text-gray-500"
				>Replies to this email reach the Acme support team.</Text
			>
		</Container>
	</Layout>
</template>
