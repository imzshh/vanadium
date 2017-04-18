/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';
import uuid from 'node-uuid';
const tools = {
    'histogramChart': {
        style: {
            width: 600,
            height: 200
        },
        config: {
            sampleSet: {
                timeFrom: '',
                timeTo: '',
                codes: '',
                limit: 50,
            },
            dimensionId: ''
        }
    },
    'controlChart': {
        style: {
            width: 600,
            height: 200
        },
        config: {
            sampleSet: {
                timeFrom: '',
                timeTo: '',
                codes: '',
                limit: 50,
            },
            dimensionId: ''
        }
    }
};

class MakeReportToolBox extends Component {

    render(){
        const {lang} = this.props;

        return (
            <div className="v-make-report-tool">
                <div className="v-make-report-tool-title">
                    {lang.chart}
                </div>
                <ul className="v-tool-list">
                    <li onDragEnd={() => {this.handleSetReportBox('histogramChart')}} draggable={true}>
                        <Icon type="bar-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox('controlChart')}} draggable={true}>
                        <Icon type="dot-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox('text')}} draggable={true}>
                        <Icon type="line-chart"/>
                    </li>
                    <li onDragEnd={() => {this.handleSetReportBox({type: 'picture'})}} draggable={true}>
                        <Icon type="picture"/>
                    </li>
                </ul>
            </div>
        )
    }

    handleSetReportBox(type){
        const {onSet} = this.props;
        const component = tools[type];
        if(component){
            component.id = uuid.v1();
            component.type = type;
            onSet && onSet(component);
        }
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