/**
 * Created by Administrator on 2016-7-20.
 */
import React, { Component, ProTypes } from 'react';
import { message } from 'antd';

class CanvasGlineChart extends Component {
    render() {
        const { style, data } = this.props;
        if (!data || !style) {
            return null;
        }
        const svgStyle = {
            position: 'absolute',
            left: style.left,
            top: style.top,
        };
        const lineStyle = {
            position: 'relative',
            stroke: `rgb(${data.r},${data.g},${data.b})`,
            strokeWidth: data.width || 2,
        };
        if (data && data.dashStyle == 4) {
            lineStyle.strokeDasharray = '5,5';
        }
        return (
            <svg style={svgStyle} width={style.width} height={style.height}>
                <line
                    x1={data.beginX - style.left}
                    y1={data.beginY - style.top}
                    x2={data.endX - style.left}
                    y2={data.endY - style.top}
                    style={lineStyle}
                ></line>
            </svg>
        );
    }
}

module.exports = CanvasGlineChart;
