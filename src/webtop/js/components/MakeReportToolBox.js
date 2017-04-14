/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Select,Icon,Modal,Table} from 'antd';

class MakeReportToolBox extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div className="v-make-report-tool">
                <div className="v-make-report-tool-title">
                    {lang.chart}
                </div>
                <ul className="v-tool-list">
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'bar'})}} draggable={true}>
                        <Icon type="bar-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'dot'})}} draggable={true}>
                        <Icon type="dot-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'line'})}} draggable={true}>
                        <Icon type="line-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'picture'})}} draggable={true}>
                        <Icon type="picture"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'save'})}} draggable={true}>
                        <Icon type="save"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'export'})}} draggable={true}>
                        <Icon type="export"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'printer'})}} draggable={true}>
                        <Icon type="printer"/>
                    </li>
                </ul>
            </div>
        )
    }

    handleSetReportBox(data){
        const {onSet} = this.props;
        onSet && onSet(data);
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportToolBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});