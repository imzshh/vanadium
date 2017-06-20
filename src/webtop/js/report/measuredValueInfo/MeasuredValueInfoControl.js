/**
 * Created by benyue.liu on 2017/6/14.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import MeasuredValueInfo from './MeasuredValueInfo';

class MeasuredValueInfoControl extends Component {

    render() {
        const {selected,dataSource,componentState,isMovingState} = this.props;
        const {top,left,DataSourceName,dimensionId,labelType,position,isShowLabelName,isShowDimensionName} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const infoConfig = {labelType,position,top,left,isShowLabelName,isShowDimensionName};
        let currentDimension = null;
        if(DataSourceName && dataSource){
            dataSource.forEach(item => {
                const {data,name} = item;
                const {dimensions} = data || {};
                if(name == DataSourceName){
                    dimensions && dimensions.forEach(dimension => {
                        if(dimension.id == dimensionId){
                            currentDimension = dimension;
                        }
                    });
                }
            });
        }
        return <div style={defaultStyle} onMouseDown={this.handleSelectMeasuredValueInfoComponent.bind(this)}>
            <MeasuredValueInfo selected={selected} componentState={componentState} dataSource={currentDimension} config={infoConfig}
                               isMovingState={isMovingState} onLoaded={this.handleListenInfoLoaded.bind(this)}/>
        </div>
    }

    handleListenInfoLoaded(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectMeasuredValueInfoComponent(e){
        e = e || window.event;
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

export default reduxUtility.connectComponent({
    component: MeasuredValueInfoControl,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});