/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import DimensionAttributeTable from './DimensionAttributeTable';

class DimensionAttributeControl extends Component {

    render() {
        const {selected,dataSource,pageSetting,componentState} = this.props;
        const {total,pageNum} = pageSetting || {};
        const {top,left,width,imageData = '',DataSourceName,modelName,plantName,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,zIndex,height:"91px",overflow: 'hidden'};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const params = {imageData,DataSourceName,modelName,plantName,total,pageNum};
        let data = null;
        if(DataSourceName){
            dataSource && dataSource.forEach(item => {
                if(DataSourceName == item.name){
                    data = item.data || {};
                }
            });
        }
        return <div style={defaultStyle}
                    onMouseDown={this.handleSelectCurrentDimensionAttributeComponent.bind(this)}>
            <DimensionAttributeTable componentState={componentState} params={params} dataSource={data}
                                     onLoaded={this.handleListenAttributeTableLoaded.bind(this)}/>
        </div>
    }

    handleListenAttributeTableLoaded(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentDimensionAttributeComponent(e){
        e = e || window.event;
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

export default reduxUtility.connectComponent({
    component: DimensionAttributeControl,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError'
    ]
});