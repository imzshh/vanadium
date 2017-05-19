/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';

class DimensionAttributeControl extends Component {

    render() {
        const {zIndex,componentState,dataSource} = this.props;
        const {top,left,width,height,imageData = '',DataSourceName,DataSourceType,FieldName,
            CollectionSelectType,FormatString} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,overflow: 'hidden'};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        let value = '';
        let data = null;
        dataSource && dataSource.forEach(item => {
            if(DataSourceName == item.name){
                data = item.data;
            }
        });
        if(data && DataSourceType){
            if(DataSourceType == 'Object'){
                FieldName && (value = data[FieldName]);
            }else if(DataSourceType == 'Collection' && CollectionSelectType){
                let collectionItem = null;
                if(CollectionSelectType == 'First'){
                    collectionItem = data[0];
                }else if(CollectionSelectType == 'Last'){
                    collectionItem = data[data.length - 1];
                }
                collectionItem && FieldName && (value = collectionItem[FieldName]);
            }
        }
        return <div className="v-dimension-attribute-table-border" style={defaultStyle}
                    onMouseDown={this.handleSelectCurrentDimensionAttributeComponent.bind(this)}>
            <table className='v-dimension-attribute-table'>
                <tbody className="v-dimension-attribute-table-tbody">
                    <tr>
                        <td rowSpan={3} className="v-column-first">
                            {
                                imageData ? <img src={imageData} alt="No image selected" width={100}
                                                 height={defaultStyle.height}/> :
                                    <div style={{width: 100,height: defaultStyle.height}}>No image selected</div>
                            }

                        </td>
                        <td className="v-column-second">Model:</td>
                        <td className="v-column-third">Part No:</td>
                        <td className="v-column-fourth">From:</td>
                        <td rowSpan={3} className="v-column-fifth">
                            <ul className="v-dimension-info-list">
                                <li>No.1</li>
                                <li>No.2</li>
                                <li>No.3</li>
                                <li>No.4</li>
                                <li>No.5</li>
                                <li>No.6</li>
                                <li>No.7</li>
                            </ul>
                        </td>
                        <td rowSpan={3} className="v-column-sixth">
                            <ul className="v-dimension-info-list">
                                <li>No.8</li>
                                <li>No.9</li>
                                <li>No.10</li>
                                <li>No.11</li>
                                <li>No.12</li>
                                <li>No.13</li>
                                <li>No.14</li>
                            </ul>
                        </td>
                    </tr>
                    <tr>
                        <td className="v-column-second">Plant:</td>
                        <td className="v-column-third">Part name:</td>
                        <td className="v-column-fourth">To:</td>
                    </tr>
                    <tr>
                        <td className="v-column-second">Client:</td>
                        <td className="v-column-third">Operator:</td>
                        <td className="v-column-fourth">Page:</td>
                    </tr>
                </tbody>
            </table>
        </div>
    }

    componentDidMount(){
        const {componentState,onLoaded} = this.props;
        if(componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    handleSelectCurrentDimensionAttributeComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }
}

export default reduxUtility.connectComponent({
    component: DimensionAttributeControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});