/**
 * 长沙地铁站点数据
 * 数据来源：长沙轨道交通官方线路图
 */

const STATIONS_DATA = [
    // ========== 1号线 (红色) ==========
    // 小交路限制站点: 1-5 (开福区政府-马厂)
    { id: 1, name: "开福区政府", lines: [1] },
    { id: 2, name: "马栏山", lines: [1] },
    { id: 3, name: "月湖公园北", lines: [1] },
    { id: 4, name: "北辰三角洲", lines: [1] },
    { id: 5, name: "马厂", lines: [1] },
    { id: 6, name: "开福寺", lines: [1] },
    { id: 7, name: "文昌阁", lines: [1, 6] },  // 换乘站（1/6号线）
    { id: 8, name: "培元桥", lines: [1] },
    { id: 9, name: "五一广场", lines: [1, 2] },  // 换乘站
    { id: 10, name: "黄兴广场", lines: [1] },
    { id: 11, name: "南门口", lines: [1] },
    { id: 12, name: "侯家塘", lines: [1] },
    { id: 13, name: "南湖路", lines: [1] },
    { id: 14, name: "黄土岭", lines: [1] },
    { id: 15, name: "涂家冲", lines: [1, 3] },  // 换乘站
    { id: 16, name: "铁道学院", lines: [1] },
    { id: 17, name: "友谊路", lines: [1] },
    { id: 18, name: "省政府", lines: [1] },
    { id: 19, name: "桂花坪", lines: [1] },
    { id: 20, name: "大托", lines: [1] },
    { id: 21, name: "中信广场", lines: [1] },
    { id: 22, name: "尚双塘", lines: [1] },

    // ========== 2号线 (蓝色) ==========
    // 小交路限制站点: 26-32 (梅溪湖西-麓云路)
    { id: 23, name: "望城坡", lines: [2] },
    { id: 24, name: "金星路", lines: [2] },
    { id: 25, name: "西湖公园", lines: [2] },
    { id: 26, name: "梅溪湖西", lines: [2] },
    { id: 27, name: "梅溪湖东", lines: [2] },
    { id: 28, name: "麓谷体育公园", lines: [2, 6] },  // 换乘站（2/6号线）
    { id: 29, name: "文化艺术中心", lines: [2] },
    { id: 30, name: "望岳", lines: [2] },
    { id: 31, name: "金星大道", lines: [2] },
    { id: 32, name: "麓云路", lines: [2] },
    { id: 33, name: "长沙火车站", lines: [2, 3] },  // 换乘站
    { id: 34, name: "锦泰广场", lines: [2] },
    { id: 35, name: "芙蓉广场", lines: [2] },
    { id: 36, name: "迎宾路口", lines: [2, 6] },  // 换乘站（2/6号线）
    { id: 37, name: "袁家岭", lines: [2] },
    { id: 38, name: "长沙大道", lines: [2] },
    { id: 39, name: "万家丽广场", lines: [2, 5] },  // 换乘站（2/5号线）
    { id: 40, name: "人民东路", lines: [2] },
    { id: 41, name: "长沙火车南站", lines: [2, 4] },  // 换乘站
    { id: 42, name: "光达", lines: [2] },

    // ========== 3号线 (绿色) ==========
    { id: 43, name: "山塘", lines: [3] },
    { id: 44, name: "星沙", lines: [3] },
    { id: 45, name: "星沙文体中心", lines: [3] },
    { id: 46, name: "螺丝塘", lines: [3] },
    { id: 47, name: "广生", lines: [3] },
    { id: 48, name: "星桥", lines: [3] },
    { id: 49, name: "湘龙", lines: [3] },
    { id: 50, name: "窑岭湘雅", lines: [3, 6] },  // 换乘站（3/6号线）
    { id: 51, name: "烈士公园东", lines: [3] },
    { id: 52, name: "东风路", lines: [3] },
    { id: 53, name: "阜埠河", lines: [3, 4] },  // 换乘站
    { id: 54, name: "灵官渡", lines: [3] },
    { id: 55, name: "大塘", lines: [3] },
    { id: 56, name: "桂花坪", lines: [3] },
    { id: 57, name: "洋湖垸", lines: [3] },

    // ========== 4号线 (棕色) ==========
    { id: 58, name: "罐子岭", lines: [4] },
    { id: 59, name: "月亮岛北", lines: [4] },
    { id: 60, name: "银双路", lines: [4] },
    { id: 61, name: "滨江新城", lines: [4] },
    { id: 62, name: "茶子山", lines: [4] },
    { id: 63, name: "观沙岭", lines: [4] },
    { id: 64, name: "六沟垅", lines: [4] },
    { id: 65, name: "湖南大学", lines: [4] },
    { id: 66, name: "湖南师大", lines: [4] },
    { id: 67, name: "溁湾镇", lines: [4] },
    { id: 68, name: "碧沙湖", lines: [4] },
    { id: 69, name: "砂子塘", lines: [4] },
    { id: 70, name: "赤岗岭", lines: [4] },
    { id: 71, name: "树木岭", lines: [4] },

    // ========== 长株潭城际 (湘潭段) ==========
    // 湘潭段限制站点: 72-76 (21:00后停运)
    { id: 72, name: "昭山", lines: [3] },
    { id: 73, name: "荷塘", lines: [3] },
    { id: 74, name: "板塘", lines: [3] },
    { id: 75, name: "湘潭北", lines: [3] },
    { id: 76, name: "湘潭", lines: [3] },

    // ========== 5号线 (紫色) ==========
    { id: 77, name: "水渡河", lines: [5] },
    { id: 78, name: "鸭子铺", lines: [5] },
    { id: 79, name: "马王堆", lines: [5] },
    { id: 80, name: "火炬村", lines: [5] },
    // 万家丽广场已在2号线定义为换乘站 (id: 39)
    { id: 81, name: "芙蓉区政府", lines: [5] },
    { id: 82, name: "土桥", lines: [5] },
    { id: 83, name: "时代阳光大道", lines: [5] },
    { id: 84, name: "圭塘", lines: [5] },
    { id: 85, name: "洞井", lines: [5] },
    { id: 86, name: "板塘冲", lines: [5] },
    { id: 87, name: "万芙路", lines: [5] },

    // ========== 6号线 (橙色) ==========
    { id: 88, name: "谢家桥", lines: [6] },
    { id: 89, name: "象鼻窝", lines: [6] },
    { id: 90, name: "省图书新馆", lines: [6] },
    { id: 91, name: "第一师范", lines: [6] },
    { id: 92, name: "湖南工商大学", lines: [6] },
    { id: 93, name: "后湖", lines: [6] },
    { id: 94, name: "麓谷公园", lines: [6] },
    // 麓谷体育公园已在2号线定义，更新为换乘站
    { id: 95, name: "涧塘", lines: [6] },
    { id: 96, name: "白鸽咀", lines: [6] },
    { id: 97, name: "湘雅三医院", lines: [6] },
    // 文昌阁已在1号线定义，更新为换乘站
    { id: 98, name: "烈士公园南", lines: [6] },
    { id: 99, name: "朝阳村", lines: [6] },
    // 窑岭湘雅已在3号线定义，更新为换乘站
    { id: 100, name: "芙蓉路", lines: [6] },
    { id: 101, name: "人民路", lines: [6] },
    { id: 102, name: "花桥", lines: [6] },
    { id: 103, name: "曹家坪", lines: [6] },
    { id: 104, name: "龙华", lines: [6] },
    { id: 105, name: "檀木桥", lines: [6] },
    { id: 106, name: "韶光", lines: [6] },
    { id: 107, name: "龙峰", lines: [6] }
];

// 线路信息
const LINES_INFO = {
    1: { name: "1号线", color: "#E70012", stations: [] },
    2: { name: "2号线", color: "#0066B3", stations: [] },
    3: { name: "3号线", color: "#00A650", stations: [] },
    4: { name: "4号线", color: "#8B4513", stations: [] },
    5: { name: "5号线", color: "#9B59B6", stations: [] },
    6: { name: "6号线", color: "#FF6B35", stations: [] }
};

// 初始化线路站点列表
STATIONS_DATA.forEach(station => {
    station.lines.forEach(line => {
        if (LINES_INFO[line]) {
            LINES_INFO[line].stations.push(station.id);
        }
    });
});

// 特殊牌数据
const SPECIAL_CARDS = {
    // 折返牌 - 每条线路1张
    reverse: [
        { id: "reverse_1", type: "reverse", line: 1, name: "折返", icon: "🔄" },
        { id: "reverse_2", type: "reverse", line: 2, name: "折返", icon: "🔄" },
        { id: "reverse_3", type: "reverse", line: 3, name: "折返", icon: "🔄" },
        { id: "reverse_4", type: "reverse", line: 4, name: "折返", icon: "🔄" },
        { id: "reverse_5", type: "reverse", line: 5, name: "折返", icon: "🔄" },
        { id: "reverse_6", type: "reverse", line: 6, name: "折返", icon: "🔄" }
    ],
    // 补票牌 (+2) - 每条线路1张
    drawTwo: [
        { id: "draw2_1", type: "drawTwo", line: 1, name: "补票 +2", icon: "🎫" },
        { id: "draw2_2", type: "drawTwo", line: 2, name: "补票 +2", icon: "🎫" },
        { id: "draw2_3", type: "drawTwo", line: 3, name: "补票 +2", icon: "🎫" },
        { id: "draw2_4", type: "drawTwo", line: 4, name: "补票 +2", icon: "🎫" },
        { id: "draw2_5", type: "drawTwo", line: 5, name: "补票 +2", icon: "🎫" },
        { id: "draw2_6", type: "drawTwo", line: 6, name: "补票 +2", icon: "🎫" }
    ],
    // 瞬移牌 (万能牌) - 9张
    wild: [
        { id: "wild_1", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_2", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_3", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_4", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_5", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_6", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_7", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_8", type: "wild", name: "瞬移", icon: "🚀" },
        { id: "wild_9", type: "wild", name: "瞬移", icon: "🚀" }
    ],
    // 延长运营牌 (+4) - 仅1张
    wildDrawFour: [
        { id: "wild4_1", type: "wildDrawFour", name: "延长运营 +4", icon: "🌙" }
    ]
};

// 小交路限制的站点ID
const SMALL_LOOP_RESTRICTED_IDS = [1, 2, 3, 4, 5, 26, 27, 28, 29, 30, 31, 32];

// 湘潭段限制的站点ID (21:00后停运)
const XIANGTAN_RESTRICTED_IDS = [72, 73, 74, 75, 76];

// 卡牌类型枚举
const CardType = {
    STATION: 'station',
    REVERSE: 'reverse',
    DRAW_TWO: 'drawTwo',
    WILD: 'wild',
    WILD_DRAW_FOUR: 'wildDrawFour'
};

// 导出数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        STATIONS_DATA,
        LINES_INFO,
        SPECIAL_CARDS,
        SMALL_LOOP_RESTRICTED_IDS,
        XIANGTAN_RESTRICTED_IDS,
        CardType
    };
}
