/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import GroupControl from './GroupControl';
import uuid from 'node-uuid';
import FontAwesome from './../components/FontAwesome';

class MakeReportToolBox extends Component {

    render(){
        const {lang} = this.props;

        return (
            <div className="v-report-tool-content">
                <GroupControl title={lang.basic}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li onDragEnd={() => {this.handleSetReportBox('text')}} draggable={true}>
                            <FontAwesome type="file-text-o"/><span>{lang.text}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('image')}} draggable={true}>
                            <FontAwesome type="picture-o"/><span>{lang.image}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('line')}} draggable={true}>
                            <FontAwesome type="minus"/><span>{lang.straightLine}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('pagination')}} draggable={true}>
                            <FontAwesome type="paperclip"/><span>{lang.pagination}</span>
                        </li>
                    </ul>
                </GroupControl>
                <GroupControl title={lang.quality}>
                    <ul className="v-tool-list v-tool-margin v-tools-padding">
                        <li onDragEnd={() => {this.handleSetReportBox('tendencyChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.tendencyChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('histogramChart')}} draggable={true}>
                            <FontAwesome type="bar-chart"/><span>{lang.histogramChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('controlChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.controlChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('tidyDimensionChart')}} draggable={true}>
                            <FontAwesome type="square-o"/><span>{`${lang.dimensionInfoBox}(${lang.simplification})`}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('dimensionChart')}} draggable={true}>
                            <FontAwesome type="square-o"/><span>{lang.dimensionInfoBox}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('cpOrPpChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.cpCpkReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('sixSigmaChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.sixSigmaReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('ciiChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.ciiReport}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('paretoChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.paretoChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('skeletonChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.skeletonChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('qualificationRateChart')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.qualificationRateChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('partSizeQualificationRate')}} draggable={true}>
                            <FontAwesome type="line-chart"/><span>{lang.partSizeQualificationRateChart}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('productQualityReport')}} draggable={true}>
                            <FontAwesome type="table"/><span>{lang.dimensionQualityDataGrid}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('dimensionAttribute')}} draggable={true}>
                            <FontAwesome type="info"/><span>{lang.sampleInfo}</span>
                        </li>
                        <li onDragEnd={() => {this.handleSetReportBox('measuredValueInfo')}} draggable={true}>
                            <FontAwesome type="info"/><span>{lang.measuringValueInfo}</span>
                        </li>
                    </ul>
                </GroupControl>
            </div>
        )
    }

    handleSetReportBox(type){
        const {onSet,lang} = this.props;
        if(type){
            const componentAttributes = getFormConfig(lang,type);
            let attributes = [];
            componentAttributes && componentAttributes.forEach(item => {
                const {value,name,valueSource,sourceFieldName} = item;
                if(sourceFieldName){
                    attributes.push({name,valueSource,sourceFieldName});
                }else{
                    attributes.push({value,name,valueSource});
                }
            });
            onSet && onSet({
                type: type,
                id: uuid.v1(),
                attributes: attributes
            });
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