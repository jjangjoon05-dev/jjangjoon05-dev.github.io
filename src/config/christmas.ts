export const christmas = {
  girlfriend: '주애',
  boyfriend: '경준',
  nickname: '주애',
  date: '2026.12.25',
  title: '경준이와 주애의 크리스마스트리',
  opening: ['올해도 어느새 크리스마스가 찾아왔네.', '크리스마스 기념으로 트리 만들어 볼래?'],
  memories: [
    {
      art: 'bauble', label: '빨간 유리 구슬',
      title: '우리가 처음 사진 찍은 날',
      message: '처음 찍은 사진이다 보니 엄청 어색해보이네.\n그때는 우리가 이렇게 가까워질 줄 몰랐는데.\n이렇게 2번째 크리스마스를 같이 보낼 줄이야.',
      photo: './images/memories/01.jpg', focalPoint: '50% 50%', fit: 'contain'
    },
    {
      art: 'bell', label: '황금 종',
      title: '우리의 1일',
      message: '연극보고 낙상공원에서 산책했지.\n고백하기 전에 떨렸던게 기억이 나네.',
      photo: './images/memories/02.jpg', focalPoint: '50% 50%', fit: 'contain'
    },
    {
      art: 'snowflake', label: '수정 눈송이',
      title: '첫눈이 내린날, 우리',
      message: '어디를 갔는지보다\n너랑 함께였다는 게 더 기억에 남아.',
      photo: './images/memories/03.jpg', focalPoint: '50% 50%', fit: 'contain'
    },
    {
      art: 'bow', label: '자줏빛 리본',
      title: '함께 첫 여행가던 순간',
      message: '이렇게 웃는 네 모습을 보면\n나도 모르게 따라 웃게 돼.',
      photo: './images/memories/04.jpg', focalPoint: '50% 50%', fit: 'contain'
    },
    {
      art: 'teddy', label: '작은 곰 인형',
      title: '우리가 함께한지 1주년 되는 날',
      message: '주애같이 귀엽고 작은 케이크를 가지고\n첼린지 찍으면서 한강 가던 길이 생각이 나네.\n2주년에도 좋은 추억 쌓자.',
      photo: './images/memories/05.jpg', focalPoint: '50% 50%', fit: 'contain'
    },
    {
      art: 'heart', label: '유리 하트',
      title: '우리의 일상생활',
      message: '어느 한 순간보다\n주애랑 보내는 사소한 일상이 제일 좋아.\n앞으로도 같이 좋은 날들 많이 만들자!',
      photo: './images/memories/06.jpg', focalPoint: '50% 50%', fit: 'contain'
    },
  ] as {art:string; label:string; title:string; message:string; photo:string; focalPoint:string; fit:'contain'|'cover'}[],
  // Each pair is a fraction of the tree image, measured from its upper left.
  branches: [[.45,.27],[.62,.39],[.33,.47],[.47,.60],[.74,.67],[.29,.75]],
  letter: `사랑하는 주애에게.

올해도 어느새 크리스마스가 찾아왔네.

주애가 코딩으로 선물을 해달라고 하도 쫄라서
어떤 선물을 해주면 좋을까
한~~참을 고민하다가
우리의 추억을 하나씩 담아봤어.

사진을 고르다 보니까
우리가 함께한 순간들이 생각보다 참 많더라고.

별거 아닌 일에도 같이 웃고,
맛있는 걸 먹으러 다니고,
아무 목적 없이 걷던 날들까지.

그런 평범한 하루들이
나한테는 참 소중한 기억이 됐어.

내년 크리스마스에는
오늘보다 더 많은 추억이 생겨 있겠지?

앞으로도 우리 같이
예쁜 추억 많이 만들어 가자.

메리 크리스마스.
많이 사랑해.

{날짜}
{보내는이}이가`,
  closingLines: [
    '우리가 함께 웃었던 날들 사이에\n오늘도 오래 남았으면 좋겠어.',
    '앞으로 주애와 함께 \n크리스마스를 보내고 싶어.'
  ],
  surprise: ['마지막으로...', '사랑해 주애야.'],
  showSurprise: true,
  music: { cabin: './audio/carol.mp3', finale: './audio/starlight.mp3', volume: .40, effects: .32 },
  animation: { respectReducedMotion: true, gentle: false }
}

