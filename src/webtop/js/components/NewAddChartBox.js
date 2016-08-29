/**
 * Created by benyue.liu on 2016/8/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Icon,message} from 'antd';

class NewAddChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            chartStyle: {
                top: 165,
                left: 220,
                width: 180,
                height: 200
            },
            initPointStyle: {
                x: 0,
                y: 0
            },
            isShowEditDiv: false
        }
    }

    render(){
        const {lang,isDrag,name} = this.props;
        const {chartStyle,isShowEditDiv} = this.state;
        let newStyle = this.trimDragDivStyle(chartStyle);
        let deleteDivStyle = 'v-hide-div';
        if(isShowEditDiv){
            deleteDivStyle = 'v-edit-btn';
        }
        return (
            <div draggable={isDrag} style={newStyle} onDragOver={this.handleChartDragOver.bind(this)} onClick={this.handleEditChartClick.bind(this)}
                 onDragStart={this.handleChartDragStart.bind(this)} onDragEnd={this.handleChartDragEnd.bind(this)}>
                <ul className='v-pointchart-top-ul'>
                    <li>-1.5</li>
                    <li>AV:-</li>
                    <li>1.5</li>
                </ul>
                <div style={{width: '180px',height: '117px'}}></div>
                <div className='v-pointchart-middle-div'>
                    {name}
                </div>
                <ul className='v-pointchart-bottom-ul'>

                </ul>
                <ul className={deleteDivStyle}>
                    <li onClick={this.handleDeleteNowModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                </ul>
            </div>
        )
    }

    componentWillMount(){
        const {data,index} = this.props;
        let chartIndex = 0;
        if(data){
            data.forEach(item => {
                if(item.componentType == 'PointStatusInfo'){
                    chartIndex++;
                    if((chartIndex - 1) == index){
                        const chartStyle = {
                            left: item.left + 220,
                            top: item.top + 165,
                            width: item.width,
                            height: item.height
                        };
                        this.setState({
                            chartStyle: chartStyle
                        });
                    }
                }
            });
        }
    }

    componentDidMount(){
        const {onChange,index,pointId} = this.props;
        const {chartStyle} = this.state;
        if(onChange){
            let chartObj = {
                pointId: pointId,
                top: chartStyle.top - 165,
                left: chartStyle.left - 220,
                width: chartStyle.width,
                height: chartStyle.height
            };
            onChange(chartObj,index);
        }
    }

    handleDeleteNowModel(e){
        e = e || window.event;
        const {index,onDelete} = this.props;
        e.stopPropagation();
        if(onDelete){
            onDelete(index);
        }
    }

    handleEditChartClick(){
        const {isShowEditDiv} = this.state;
        this.setState({
            isShowEditDiv: !isShowEditDiv
        });
    }

    handleChartDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleChartDragStart(e){
        e = e || window.event;
        const {chartStyle} = this.state;
        let oldPageX = chartStyle.left || 0;
        let oldPageY = chartStyle.top || 0;
        this.setState({
            initPointStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX
            }
        });
        return false;
    }

    handleChartDragEnd(e){
        e = e || window.event;
        const {initPointStyle,chartStyle} = this.state;
        const moveToY = e.pageY - initPointStyle.y + 8 > 165 ? e.pageY - initPointStyle.y + 8 : chartStyle.top;
        const moveToX = e.pageX - initPointStyle.x > 220 ? e.pageX - initPointStyle.x : chartStyle.left;
        this.setState({
            chartStyle: {
                top: moveToY,
                left: moveToX,
                width: chartStyle.width,
                height: chartStyle.height
            }
        });
        const {onChange,index,pointId} = this.props;
        if(onChange){
            let layoutObj = {
                pointId: pointId,
                top: moveToY - 165,
                left: moveToX - 220,
                width: chartStyle.width,
                height: chartStyle.height
            };
            onChange(layoutObj,index);
        }
    }

    trimDragDivStyle(style){
        const leftValue = style.left - 220;
        const topValue = style.top - 165;
        return {
            position: 'absolute',
            backgroundColor: '#ffffff',
            cursor: 'move',
            top: topValue + 'px',
            left: leftValue + 'px',
            width: style.width + 'px',
            height: style.height + 'px',
            border: '1px solid #cccccc'
        };
    }
}

export default reduxUtility.connectComponent({
    component: NewAddChartBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});