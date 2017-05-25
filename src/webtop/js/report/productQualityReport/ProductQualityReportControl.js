/**
 * Created by benyue.liu on 2017/5/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ProductQualityControl from './ProductQualityControl';

class ProductQualityReportControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,timeFrom,timeTo,limit,partId,regionId,dimensionIds,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex,overflow: 'hidden'};
        if (selected) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const params = {timeFrom,timeTo,limit,partId,regionId,dimensionIds};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <ProductQualityControl componentState={componentState} params={params} onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <ProductQualityControl componentState={componentState} params={params}
                                       onDataChange={this.handleGetProductQualityDataSource.bind(this)}/>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleGetProductQualityDataSource(){

    }

    handleSelectCurrentComponent(e) {
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

export default reduxUtility.connectComponent({
    component: ProductQualityReportControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});