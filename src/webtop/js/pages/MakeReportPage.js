/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import MakeReportToolBox from '../components/MakeReportToolBox';
import MakeReportSetBox from '../components/MakeReportSetBox';
import EChartsBox from '../components/EChartsBox';
import {Button,message,Select,Input,Modal,Table} from 'antd';
import uuid from 'node-uuid'

class MakeReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: []
        };
        this.initComponentMoveXY = null;
        this.isComponentMove = false;
        this.currentComponentId = null;
        this.currentComponentIndex = null;
        this.curentComponentXY = null;
    }

    render(){
        const {lang} = this.props;
        const {currentReport} = this.state;
        const reportItems = [];
        currentReport && currentReport.forEach((item,index) => {
            if(item.type == 'bar' || item.type == 'line'){
                reportItems.push(<EChartsBox data={item.details} style={item.style}
                                             key={item.id} onSure={() => this.handleSureComponent(item.id,index)}/>);
            }
        });
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-make-report-page">
                        <MakeReportToolBox onSet={this.handleSetReport.bind(this)}/>
                        <div className="v-make-report-content" onMouseDown={this.handleListenMouseDown.bind(this)}
                             onMouseMove={this.handleListenMouseMove.bind(this)} onMouseUp={this.handleListenMouseUp.bind(this)}>
                            {reportItems}
                        </div>
                        <MakeReportSetBox />
                    </div>
                </div>
            </div>
        )
    }

    handleSureComponent(id,index){
        const {currentReport} = this.state;
        if(index || index === 0){
            if(currentReport && currentReport[index]){
                const style = currentReport[index].style;
                style && (this.curentComponentXY = {
                    x: style.left || 0,
                    y: style.top || 0
                });
            }
        }
        this.currentComponentId = id;
        this.currentComponentIndex = index;
    }

    handleListenMouseDown(e){
        e = e || window.event;
        e.preventDefault();
        this.initComponentMoveXY = {
            x: e.pageX,
            y: e.pageY
        };
        this.isComponentMove = true;
        return true;
    }

    handleListenMouseMove(e){
        if(!this.isComponentMove){
            return;
        }
        e = e || window.event;
        e.preventDefault();
        const initXY = this.initComponentMoveXY;
        let x = e.pageX,y = e.pageY;
        if(initXY){
            x = e.pageX - initXY.x;
            y = e.pageY - initXY.y;
        }
        if((x || x === 0) && (y || y === 0)){
            this.changeCurrentComponent(x,y);
        }
        return true;
    }

    handleListenMouseUp(e){
        e = e || window.event;
        e.preventDefault();
        this.isComponentMove = false;
        this.initComponentMoveXY = null;
        this.currentComponentId = null;
        this.currentComponentIndex = null;
        this.curentComponentXY = null;
    }

    handleSetReport(data){
        const {currentReport} = this.state;
        let reportComponents = [];
        if(currentReport){
            reportComponents = [].concat(currentReport);
        }
        const {type} = data || {};
        if(type == 'bar'){
            reportComponents.push({
                type: type,
                id: uuid.v1(),
                details: {
                    options: {
                        animation: false,
                        tooltip: {
                            trigger: 'axis'
                        },
                        grid: {
                            left: 50,
                            right: 0,
                            top: 5,
                            bottom: 5
                        },
                        xAxis: {
                            type: 'category',
                            show: false,
                            data: [1,2,3,4,5]
                        },
                        yAxis: {
                            type: 'value'
                        },
                        series: [{
                            name: '销量',
                            type: 'bar',
                            label: {
                                normal: {
                                    show: true,
                                    position: 'inside'
                                }
                            },
                            data: [20,9,18,31,12]
                        }]
                    },
                    header: {

                    },
                    footer: {

                    }
                }
            });
        }else if(type == 'line'){
            reportComponents.push({
                type: type,
                id: uuid.v1(),
                details: {
                    options: {
                        animation: false,
                        tooltip: {
                            trigger: 'axis'
                        },
                        grid: {
                            left: 50,
                            right: 0,
                            top: 5,
                            bottom: 5
                        },
                        xAxis: {
                            type: 'category',
                            show: false,
                            data: [1,2,3,4,5]
                        },
                        yAxis: {
                            type: 'value'
                        },
                        series: [{
                            name: '销量',
                            type: 'line',
                            data: [20,9,18,31,12]
                        }]
                    },
                    header: {

                    },
                    footer: {

                    }
                },
                style: {

                }
            });
        }
        this.setState({
            currentReport: reportComponents
        });
    }

    changeCurrentComponent(xValue,yValue){
        const {currentReport} = this.state;
        const index = this.currentComponentIndex;
        const xy = this.curentComponentXY;
        const {x,y} = xy || {};
        if(!index && index !== 0){
            return;
        }
        if(currentReport && this.currentComponentId){
            const list = [].concat(currentReport);
            const componentItem = list[index];
            const style = componentItem.style || {};
            style.position = 'absolute';
            style.top = y ? y + yValue : yValue;
            style.left = x ? x + xValue : xValue;
            componentItem.style = style;
            list[index] = componentItem;
            this.setState({
                currentReport: list
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});