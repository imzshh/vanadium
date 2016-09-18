import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

import * as partSummaryApi from '../apis/partSummaryApi.js';

class PartSummaryControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            summaryStatistics: null
        }
    }

    render() {
        let {style, config} = this.props;
        if (!config) {
            config = {};
        }
        const imgStyle = {
            position: 'absolute',
            top: '25px',
            left: 0,
            width: style.width - 2,
            height: style.height - 55
        };
        const titleStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '25px',
            lineHeight: '25px',
            textAlign: 'center'
        };
        const bottomStyle = {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: '60px',
            lineHeight: '60px',
            textAlign: 'center'
        };
        let imgHtml = '';
        if(config.imageData){
            imgHtml = <img src={'data:image/jpg;base64,' + config.imageData} alt="" width={`${style.width - 2}px`} height={`${style.height - 55}px`} style={imgStyle}/>;
        }
        return (
            <div style={style}>
                <div style={titleStyle}><span onClick={this.handleViewSubNode.bind(this)} style={{display: 'inline-block',textDecoration: 'underline'}}>{config.title}</span></div>
                {imgHtml}
                <div style={bottomStyle}>

                </div>
            </div>
        )
    }

    componentDidMount() {
        const {config,subData} = this.props;
        if (config) {
            const newConfig = {
                targetId: config.targetId,
                targetType: config.targetType,
                querySamplesOption: config.querySamplesOption,
                statisticTypes: config.statisticTypes
            };
            newConfig.subNodeSummaryOptions = this.trimPartSummaryArgs(subData);
            console.log(newConfig);
            this.loadPartSummaryData({option: newConfig});
        }
    }

    handleViewSubNode(){
        const {onViewSubNode,subData,parentId,config} = this.props;
        if(onViewSubNode && config.targetType == 'Node'){
            if(subData && subData.length){
                onViewSubNode(subData,parentId);
            }
        }
    }

    trimPartSummaryArgs(subNodes){
        let config = [];
        if(subNodes && subNodes.length){
            subNodes.forEach(node => {
                if(node.componentType == 'PartSummary'){
                    const configObj = node.componentConfig;
                    const newConfig = {
                        targetId: configObj.targetId,
                        targetType: configObj.targetType,
                        querySamplesOption: configObj.querySamplesOption,
                        statisticTypes: configObj.statisticTypes
                    };
                    const subComponents = node.subComponents;
                    newConfig.subNodeSummaryOptions = this.trimPartSummaryArgs(subComponents) || [];
                    config.push(newConfig);
                }
            });
        }
        return config;
    }

    loadPartSummaryData(options) {
        partSummaryApi.viewStatisticData(options).then(({response, body}) => {
            this.setState({
                summaryStatistics: body.summaryStatistics
            });
        });
    }
}

export default reduxUtility.connectComponent({
    component: PartSummaryControl,
    stateProps: [
        'groups',
        'lang'
    ],
    actionProps: [
    ]
});