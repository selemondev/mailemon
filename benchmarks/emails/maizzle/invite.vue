<script setup>
defineProps({
	inviter: { type: String, required: true },
	team: { type: String, required: true },
	acceptUrl: { type: String, required: true },
	logoUrl: { type: String, required: true },
	helpUrl: { type: String, required: true },
});
</script>

<template>
	<Layout>
		<Container class="max-w-[560px] bg-white p-8">
			<Img :src="logoUrl" :alt="team" width="80" height="24" />
			<Text>{{ inviter }} invited you to the {{ team }} workspace.</Text>
			<Button
				:href="acceptUrl"
				class="rounded-lg bg-[#111111] px-5 py-3 text-white"
				>Accept the invite</Button
			>
			<Text class="text-[13px] text-gray-500"
				>Questions? <Link :href="helpUrl">Read the help page</Link>.</Text
			>
		</Container>
	</Layout>
</template>
