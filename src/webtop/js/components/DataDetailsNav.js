/**
 * Created by Administrator on 2016/6/16.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

class DataDetailsNav extends Component {

    render(){
        let {lang,shopId,partId,regionId,routers} = this.props;
        let url = `/shops/${shopId}/parts/`;
        if(partId){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        if(routers){
            url = url + routers[2].path + '/';
        }
        return(
            <ul className='v-chart-nav'>
                <li><Link to={'#'}>{lang.pandect}</Link></li>
                <li><Link to={url + 'qualificationRate'}>{lang.percentageOfPassReport}</Link></li>
                <li><Link to={url + 'sixSigmaChart'}>{lang.sixSigmaPercentageOfPass}</Link></li>
                <li><Link to={url + 'cpPp'}>{lang.cpCpkReport}</Link></li>
                <li><Link to={url + 'cii'}>{lang.ciiReport}</Link></li>
                <li><Link to={'#'}>{lang.productQualityReport}</Link></li>
                <li><Link to={'#'}>{lang.paretoChart}</Link></li>
                <li><Link to={'#'}>{lang.correlationCompute}</Link></li>
                <li><Link to={'#'}>{lang.crossCorrelationParts}</Link></li>
                <li><Link to={url + 'correlation'}>{lang.correlationArrange}</Link></li>
                <li><Link to={url + 'activityManagement'}>{lang.activity}</Link></li>
                <li><Link to={url + 'alarmEvents'}>{lang.alarmMessages}</Link></li>
                <li><Link to={url + 'dataExporting'}>{lang.dataExporting}</Link></li>
                <li><Link to={url + 'monitoringManagement'}>{lang.monitoringManagement}</Link></li>
            </ul>
        )
    }
}

export default reduxUtility.connectComponent({
    component: DataDetailsNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});